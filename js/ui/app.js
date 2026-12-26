/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: js/ui/app.js
 * ROL: El controlador: l'inici (la taula que es va omplint i el codi), la sessió
 *      de tres minuts i el final. Desa taules:v1:estat després de cada resposta.
 * ARQUITECTURA: El temps es mesura però no es veu mai. Cada pregunta surt quan
 *      l'alumne prem Comprova o Enter: res no es mou sol.
 * DEPENDÈNCIES: tots els altres scripts (vegeu l'ordre a index.html).
 * ============================================================================
 */
(function () {
    'use strict';
    const { $, el, svg, frase, avis, anuncia, llegeix, desa, teclat, escriu, enter } = window.Comu;
    const { Planificador: P, Pistes, Codi, Atzar, Textos: T } = window;
    const CLAU = 'taules:v1:estat';

    /** El dia d'avui, com un enter, a l'hora d'aquest ordinador. */
    const avui = () => {
        const d = new Date();
        return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    };
    const llavor = () => (window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0);

    const X = { E: P.valida(llegeix(CLAU), avui()), S: null, atzar: Atzar.crea(llavor()) };
    const guarda = () => desa(CLAU, X.E);
    const tactil = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    function mostra(...nodes) {
        $('cos').replaceChildren(...nodes.flat(Infinity).filter(Boolean));
        window.scrollTo(0, 0);
    }
    const titol = text => el('h1', { tabindex: -1 }, text);
    const boto = (text, quan, classe) => el('button', { type: 'button', class: 'boto ' + (classe || ''), onclick: quan }, text);
    const botoText = (text, quan) => el('button', { type: 'button', class: 'boto-text', onclick: quan }, text);

    // ── Inici ───────────────────────────────────────────────────────────────
    function inici() {
        X.S = null;
        const proxim = P.tria(X.E, P.novaSessio(), avui(), X.atzar),
            sap = P.ORDRE.filter(f => P.nivell(X.E, f) === 'sap').length,
            verge = !Object.keys(X.E.fets).length;
        mostra(
            titol(T.inici.titol),
            el('p', {}, proxim ? (verge ? T.inici.primer : T.inici.lema) : T.inici.jaesta),
            proxim ? boto(T.inici.comenca, comenca) : null,
            el('h3', {}, T.inici.taula),
            taula(),
            el('p', { class: 'peu-figura' }, `${T.inici.compte(sap)} ${T.inici.peu}`),
            codi(verge)
        );
    }
    /** La taula de multiplicar: només hi surt el que l'alumne ja sap. */
    function taula() {
        const N = [2, 3, 4, 5, 6, 7, 8, 9];
        return el(
            'table',
            { class: 'graella' },
            el('tr', {}, el('td', { class: 'canto' }, '·'), N.map(n => el('th', { scope: 'col' }, String(n)))),
            N.map(a =>
                el(
                    'tr',
                    {},
                    el('th', { scope: 'row' }, String(a)),
                    N.map(b => {
                        const n = P.nivell(X.E, P.nom(a, b));
                        return el('td', { class: n }, n === 'sap' ? String(a * b) : el('span', { class: 'sr' }, n === 'nova' ? 'encara no' : 'en marxa'));
                    })
                )
            )
        );
    }
    function codi(verge) {
        const caixa = el('div', { class: 'panell codi' });
        const M = el('div', { class: 'avis' });
        const di = (tipus, text) => {
            avis(M, tipus, text);
            anuncia(text);
        };
        const camp = el('textarea', { 'class': 'camp llarg', 'rows': 3, 'aria-label': T.codi.camp, 'autocapitalize': 'characters', 'spellcheck': 'false' });
        let segur = verge;
        const recupera = boto(
            T.codi.recupera,
            () => {
                const r = Codi.llegeix(camp.value);
                if (!r.ok) return di('mal', r.error === 'llarg' ? T.codi.llarg(camp.value.replace(/[\s·.-]/g, '').length) : T.codi[r.error]);
                if (!segur) {
                    segur = true;
                    return di('info', T.codi.segur);
                }
                X.E = P.valida(r.E, avui());
                guarda();
                inici();
                anuncia(T.codi.fet);
            },
            'segon'
        );
        const entra = el('div', { hidden: true }, camp, M, recupera);
        const tinc = botoText(T.codi.tinc, () => {
            entra.hidden = false;
            tinc.hidden = true;
            camp.focus();
        });
        if (!verge) {
            const text = Codi.escriu(X.E, avui());
            const copia = botoText(T.codi.copia, () => {
                const fet = () => (copia.textContent = T.codi.copiat);
                if (navigator.clipboard) navigator.clipboard.writeText(text).then(fet, () => {});
                else {
                    getSelection().selectAllChildren(caixa.querySelector('output'));
                    if (document.execCommand('copy')) fet();
                }
            });
            caixa.append(el('b', {}, T.codi.titol), el('p', {}, T.codi.explica), el('output', { class: 'lletres' }, text), el('div', { class: 'separats' }, copia, tinc), entra);
        } else caixa.append(tinc, entra);
        return caixa;
    }

    // ── Sessió ──────────────────────────────────────────────────────────────
    function comenca() {
        X.S = P.novaSessio();
        seguent(null);
    }
    function seguent(anterior) {
        const f = P.acabada(X.S) ? null : P.tria(X.E, X.S, avui(), X.atzar);
        if (!f) return final();
        pregunta(P.forma(X.E, f, X.atzar), anterior);
    }
    const TECLES = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(t => ({ t })).concat([{ t: '⌫', acc: 'esborra', nom: 'esborra' }, { t: '0' }, { t: '↵', acc: 'envia', nom: T.sessio.comprova }]);

    function pregunta(q, anterior) {
        const inicial = performance.now();
        const r = { errors: 0, ajuda: false, ms: null };
        const fila = el('div', { class: 'operacio' });
        const nou = (nom, llarg) =>
            enter(
                el('input', { 'class': 'camp', 'type': 'text', 'inputmode': tactil ? 'none' : 'numeric', 'maxlength': llarg, 'autocomplete': 'off', 'aria-label': nom }),
                envia
            );
        const camps = q.tipus === 'parella' ? [nou(T.sessio.camp, 1), nou(T.sessio.camp2, 1)] : [nou(T.sessio.camp, q.tipus === 'factor' ? 1 : 2)];
        let actiu = camps[0];
        camps.forEach((c, i) => {
            c.addEventListener('focus', () => (actiu = c));
            c.addEventListener('input', () => {
                c.value = c.value.replace(/\D/g, '');
                if (c.value && camps[i + 1]) camps[i + 1].focus();
            });
        });
        const n = t => el('span', {}, String(t));
        if (q.tipus === 'producte') fila.append(n(q.a), n('·'), n(q.b), n('='), camps[0]);
        else if (q.tipus === 'factor') fila.append(n(q.a), n('·'), camps[0], n('='), n(q.p));
        else fila.append(n(q.p), n('='), camps[0], n('·'), camps[1]);
        const M = el('div', { class: 'avis' }),
            dibuix = el('div', {});
        const nosel = botoText(T.sessio.nosel, () => {
            r.ajuda = true;
            marca();
            ajuda('');
        });
        const marca = () => {
            if (r.ms === null) r.ms = performance.now() - inicial;
        };

        function envia() {
            const v = camps.map(c => c.value);
            if (v.some(x => !x)) {
                avis(M, 'info', T.sessio.falta);
                return camps[v.findIndex(x => !x)].focus();
            }
            marca();
            const [x, y] = v.map(Number);
            const be = q.tipus === 'producte' ? x === q.p : q.tipus === 'factor' ? x === q.b : x * y === q.p;
            if (be) {
                P.apunta(X.E, X.S, q.f, r, avui());
                guarda();
                const [a, b] = q.tipus === 'parella' ? [x, y] : [q.a, q.b];
                return seguent([a, b, q.p]);
            }
            r.errors++;
            ajuda(q.tipus === 'parella' ? T.sessio.noParella(x, y, x * y) : T.sessio.no(x));
        }
        /** Primer cop, on recolzar-se; segon, quant fa allò; a partir del tercer, també els punts. */
        let nivell = 0;
        function ajuda(abans) {
            const k = Math.min(nivell, 1);
            let text;
            if (q.tipus === 'producte') {
                const p = Pistes.pista(X.E, q.a, q.b);
                text = T.pista[p.mena][k](p.base[0], p.base[1], p.k, p.valor);
                if (nivell >= 1) dibuix.replaceChildren(punts(p));
            } else if (q.tipus === 'factor') text = k === 0 ? T.pista.factor[0](q.a, q.p) : q.b > 5 ? T.pista.factor[1](q.a, q.p, 5 * q.a) : T.pista.factorBaix(q.a, q.p);
            else text = T.pista.parella[k](q.a, q.p);
            nivell++;
            avis(M, 'mal', frase((abans ? abans + ' ' : '') + text));
            if (!abans) M.className = 'avis info';
            anuncia(M.textContent);
            camps.forEach(c => (c.value = ''));
            camps[0].focus();
        }
        mostra(
            el('p', { class: 'anterior' }, anterior ? T.sessio.anterior(...anterior) : ' '),
            el('h1', { class: 'petit' }, T.sessio.enunciat[q.tipus]),
            fila,
            M,
            dibuix,
            teclat(TECLES, k => (k.acc === 'envia' ? envia() : escriu(actiu, k))),
            el('div', { class: 'separats' }, nosel, botoText(T.sessio.surt, final))
        );
        camps[0].focus({ preventScroll: true });
        if (anterior) anuncia(T.sessio.anterior(...anterior));
    }

    /** x files de y punts: en gris, la part que ja sap; en color o en blanc, la que hi va o hi sobra. */
    function punts(p) {
        const files = { mes: p.x, menys: p.x + 1, doble: p.x, meitat: 10 }[p.mena];
        const base = { mes: p.x - 1, menys: p.x, doble: p.x / 2, meitat: 5 }[p.mena];
        const classe = { mes: 'nou', menys: 'fora', doble: 'nou', meitat: 'fora' }[p.mena];
        const D = [];
        for (let f = 0; f < files; f++)
            for (let c = 0; c < p.y; c++) D.push(svg('circle', { class: 'punt ' + (f < base ? 'base' : classe), cx: c + 0.5, cy: f + 0.5 + (f >= base ? 0.25 : 0), r: 0.32 }));
        return el('div', { class: 'taulell' }, svg('svg', { class: 'punts', viewBox: `0 0 ${p.y} ${files + 0.25}`, width: 22 * p.y, height: 22 * (files + 0.25), role: 'img', 'aria-label': `${files} files de ${p.y} punts` }, D));
    }

    // ── Final ───────────────────────────────────────────────────────────────
    function final() {
        const C = X.S.costen;
        if (!X.S.torn) return inici();
        mostra(
            titol(T.final.titol),
            el('p', {}, C.length ? T.final.costen : T.final.cap),
            C.length ? el('ul', { class: 'costen' }, C.map(f => el('li', {}, `${P.parts(f).join(' · ')} = ${P.producte(f)}`))) : null,
            boto(T.final.torna, inici)
        );
        $('cos').querySelector('h1').focus();
    }

    // Un canvi de dia amb la pàgina oberta: en tornar-hi, l'inici es posa al dia
    document.addEventListener('visibilitychange', () => !document.hidden && !X.S && inici());
    inici();
})();
