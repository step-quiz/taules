/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: js/motor/codi.js
 * ROL: Tot el progrés en un codi de 44 lletres i xifres, per no perdre'l als
 *      Chromebooks que s'esborren cada nit.
 *   De cada fet només importa la caixa i els dies que falten perquè torni: 38
 *   possibilitats (mai vist, o caixa c amb 0…INTERVAL[c] dies). Els 36 fets són
 *   les xifres d'un nombre en base 38. S'hi afegeixen el dia (13 bits, des de l'1
 *   de setembre del 2026) i 15 bits de control: 218 bits = 44 caràcters en base 32.
 *   L'alfabet no té I, L, O ni U: es pot copiar a mà.
 * ARQUITECTURA: Pur, sense DOM. BigInt.
 * DEPENDÈNCIES: js/motor/planificador.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./planificador.js'));
    else arrel.Codi = fabrica(arrel.Planificador);
})(typeof self !== 'undefined' ? self : this, function (P) {
    'use strict';
    const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    const LLARG = 44;
    const DIA0 = 20697; // 1 de setembre del 2026, en dies des de l'1 de gener del 1970
    const ESTATS = 38;
    // primer estat de cada caixa: 0 = mai vist
    const INICI = P.INTERVAL.reduce((o, d) => o.concat(o[o.length - 1] + d + 1), [1]);

    const control = n => {
        let h = 0x811c9dc5;
        for (const x of n.toString(36)) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0;
        return BigInt((h ^ (h >>> 15)) & 0x7fff);
    };
    function escriu(E, avui) {
        let n = 0n;
        P.ORDRE.slice()
            .reverse()
            .forEach(f => {
                const x = E.fets[f];
                const e = x ? INICI[x.c] + Math.max(0, Math.min(P.INTERVAL[x.c], P.falten(x, avui))) : 0;
                n = n * BigInt(ESTATS) + BigInt(e);
            });
        n = (n << 13n) | BigInt(Math.max(0, Math.min(8191, avui - DIA0)));
        n = (n << 15n) | control(n);
        let t = '';
        for (let i = 0; i < LLARG; i++) {
            t = ABC[Number(n & 31n)] + t;
            n >>= 5n;
        }
        return t.match(/.{4}/g).join('-');
    }
    /** Torna { ok: true, E, dia } o { ok: false, error: 'llarg' | 'lletra' | 'control' } */
    function llegeix(text) {
        const s = String(text || '')
            .toUpperCase()
            .replace(/[\s·.-]/g, '')
            .replace(/O/g, '0')
            .replace(/[IL]/g, '1');
        if (s.length !== LLARG) return { ok: false, error: 'llarg' };
        let n = 0n;
        for (const x of s) {
            const k = ABC.indexOf(x);
            if (k < 0) return { ok: false, error: 'lletra' };
            n = (n << 5n) | BigInt(k);
        }
        const c = n & 0x7fffn;
        n >>= 15n;
        if (control(n) !== c) return { ok: false, error: 'control' };
        const dia = Number(n & 8191n) + DIA0;
        n >>= 13n;
        const E = P.nouEstat();
        for (const f of P.ORDRE) {
            const e = Number(n % BigInt(ESTATS));
            n /= BigInt(ESTATS);
            if (!e) continue;
            let k = 5;
            while (INICI[k] > e) k--;
            // falten = d + INTERVAL − dia  →  d
            E.fets[f] = { c: k, d: dia + (e - INICI[k]) - P.INTERVAL[k] };
        }
        return n === 0n ? { ok: true, E, dia } : { ok: false, error: 'control' };
    }
    return { escriu, llegeix, LLARG, DIA0 };
});
