/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: js/motor/pistes.js
 * ROL: En quina multiplicació es pot recolzar l'alumne per trobar a · b. De totes
 *      les maneres possibles, la que surt d'un producte que ell ja sap.
 *   { mena, x, y, base: [x', y], k, valor }   per trobar x · y (x files de y punts)
 *     mena  'mes'    base i k més         7 · 8 = 7 · 7 + 7
 *           'menys'  base i k menys       9 · 7 = 10 · 7 − 7
 *           'doble'  el doble de la base  8 · 7 = 2 · (4 · 7)
 *           'meitat' la meitat de la base 5 · 7 = (10 · 7) : 2
 *     valor  el que fa la base
 * ARQUITECTURA: Pur, sense DOM.
 * DEPENDÈNCIES: js/motor/planificador.js
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = fabrica(require('./planificador.js'));
    else arrel.Pistes = fabrica(arrel.Planificador);
})(typeof self !== 'undefined' ? self : this, function (P) {
    'use strict';
    /** Com de segur està un producte: per 1 i per 10, sempre; els altres, la seva caixa. */
    function seguretat(E, x, y) {
        if (x === 1 || y === 1 || x === 10 || y === 10) return 6;
        const f = E.fets[P.nom(x, y)];
        return f ? f.c : -1;
    }
    function totes(a, b) {
        const o = [];
        [
            [a, b],
            [b, a],
        ].forEach(([x, y]) => {
            const afegeix = (mena, base, k, cost) => o.push({ mena, x, y, base, k, cost, valor: base[0] * base[1] });
            if (x === 9) afegeix('menys', [10, y], y, 0);
            if (x === 5) afegeix('meitat', [10, y], null, 0.5);
            if (x > 2) afegeix('mes', [x - 1, y], y, 1);
            if (x === 2) afegeix('mes', [1, y], y, 0);
            if (x === 4 || x === 8 || x === 6) afegeix('doble', [x / 2, y], null, 1.5);
            if (x < 9) afegeix('menys', [x + 1, y], y, 2.5);
        });
        return o;
    }
    /** La millor per a aquest alumne: la base més segura i, si empaten, el càlcul més curt. */
    function pista(E, a, b) {
        return totes(a, b)
            .map(p => Object.assign(p, { s: seguretat(E, p.base[0], p.base[1]) }))
            .sort((p, q) => q.s - p.s || p.cost - q.cost)[0];
    }
    /** El resultat que surt de seguir la pista (per a les proves). */
    const resultat = p => ({ mes: p.valor + p.k, menys: p.valor - p.k, doble: 2 * p.valor, meitat: p.valor / 2 })[p.mena];
    return { totes, pista, resultat };
});
