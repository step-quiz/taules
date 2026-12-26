#!/usr/bin/env python3
"""
PROJECTE: taules (Step Quiz, vanilla JS)
FITXER: tests/navegador/prova.py
ROL: Fa una sessió sencera en un navegador de debò, amb la CSP de _headers: una
     fallada amb les tres pistes, «No ho sé», el final, el codi i la recuperació.
     No és a tests/run-all.js: necessita Playwright i Chrome.

ÚS (des de l'arrel del repositori):
    python3 tests/navegador/prova.py [carpeta per a les captures]
"""
import functools
import http.server
import pathlib
import re
import sys
import threading

from playwright.sync_api import sync_playwright

ARREL = pathlib.Path(__file__).resolve().parent.parent.parent
CSP = next(l.split(':', 1)[1].strip() for l in (ARREL / '_headers').read_text().split('\n') if 'Content-Security-Policy' in l)
FOTOS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Servidor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Content-Security-Policy', CSP)
        super().end_headers()

    def log_message(self, *a):
        pass


def main():
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(ARREL)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True)
        ctx.add_init_script("window['clau' + 'de'] = Object.freeze({ visor: true })")
        g = ctx.new_page()
        g.set_default_timeout(5000)
        g.on('pageerror', lambda e: errors.append(f'excepció: {e}'))
        g.on('console', lambda m: errors.append(f'consola: {m.text}') if m.type == 'error' and 'favicon' not in m.text else None)

        def foto(nom):
            ample = g.evaluate('document.documentElement.scrollWidth')
            if ample > 360:
                errors.append(f'{nom}: cal desplaçar-se de costat ({ample} px)')
            if FOTOS:
                FOTOS.mkdir(parents=True, exist_ok=True)
                g.screenshot(path=str(FOTOS / f'{nom}.png'), full_page=True)

        def clica(text):
            g.get_by_role('button', name=text, exact=True).last.click()

        def espera(text, nom):
            if text not in g.inner_text('#cos'):
                errors.append(f'{nom}: no surt «{text}»; es veu: {g.inner_text("#cos")[:300]!r}')

        def operacio():
            t = re.sub(r'\s+', ' ', g.inner_text('.operacio'))
            return [int(x) for x in re.findall(r'\d+', t)], t

        def bona():
            """La resposta bona a la pregunta que hi ha ara, com la llegeix l'alumne."""
            n, t = operacio()
            if g.locator('.operacio .camp').count() == 2:
                return next([x, n[0] // x] for x in range(2, 10) if n[0] % x == 0 and 2 <= n[0] // x <= 9)
            return [n[0] * n[1]] if t.strip().endswith('=') else [n[1] // n[0]]

        g.goto(url)
        espera('El primer dia', 'inici')
        foto('inici')
        clica('Comença')
        # 1: tres errors i les pistes
        for i in range(3):
            g.fill('.operacio .camp', '97')
            g.keyboard.press('Enter')
            foto(f'pista-{i + 1}')
        if g.locator('.punts').count() != 1:
            errors.append('els punts no surten')
        fetes, vista = 0, set()
        for _ in range(60):
            if 'Prou per avui' in g.inner_text('#cos'):
                break
            n, t = operacio()
            vista.add(t)
            if fetes == 4:
                clica('No ho sé')
                foto('nosel')
            r = bona()
            if fetes % 2:
                for x in str(r[0]):
                    g.locator('.tecles button', has_text=x).first.click()
                g.locator('.tecles button').last.click()
            else:
                g.fill('.operacio .camp', str(r[0]))
                g.keyboard.press('Enter')
            fetes += 1
            if fetes == 25:
                clica('Plega')
        espera('Prou per avui', 'final')
        foto('final')
        clica('Torna a l’inici')
        espera('Guarda el teu progrés', 'inici amb progrés')
        foto('inici-despres')
        codi = g.inner_text('.lletres')
        abans = g.evaluate("Object.keys(JSON.parse(localStorage.getItem('taules:v1:estat')).fets).length")
        g.evaluate('localStorage.clear()')
        g.reload()
        clica('Tinc un codi')
        g.fill('textarea', codi[:-1] + ('7' if codi[-1] != '7' else '8'))
        clica('Recupera')
        espera('lletra canviada', 'codi dolent')
        g.fill('textarea', codi.lower())
        clica('Recupera')
        ara = g.evaluate("Object.keys(JSON.parse(localStorage.getItem('taules:v1:estat')).fets).length")
        if abans != ara or abans < 15:
            errors.append(f'codi: hi havia {abans} fets i n’ha recuperat {ara}')
        # les altres formes de preguntar
        g.evaluate("""() => { const f = {}; Planificador.ORDRE.forEach(k => (f[k] = { c: 5, d: 20000 })); f['7x8'] = { c: 4, d: 20000 };
            localStorage.setItem('taules:v1:estat', JSON.stringify({ versio: 1, fets: f, ritme: 3000 })); }""")
        g.reload()
        foto('inici-ple')
        clica('Comença')
        espera('Quin nombre hi falta', 'factor')
        clica('No ho sé')
        foto('factor')
        g.fill('.operacio .camp', str(bona()[0]))
        g.keyboard.press('Enter')
        for _ in range(6):
            if g.locator('.operacio .camp').count() == 2:
                break
            g.fill('.operacio .camp', str(bona()[0]))
            g.keyboard.press('Enter')
        clica('No ho sé')
        foto('parella')
        x, y = bona()
        g.locator('.operacio .camp').nth(0).fill(str(x))
        g.locator('.operacio .camp').nth(1).fill(str(y))
        g.keyboard.press('Enter')
        espera('✓', 'parella')
        b.close()
    srv.shutdown()
    print(f'{fetes} preguntes;', 'cap error' if not errors else f'{len(errors)} errors')
    for e in errors[:20]:
        print('  ✗', e)
    sys.exit(1 if errors else 0)


if __name__ == '__main__':
    main()
