/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne. Curts (≤ 40 paraules, ho comprova
 *      tests/repo.test.js), en segona persona, i sense dir mai el resultat.
 *      ESBORRANY: l'usuari els ha de revisar frase per frase (docs/STATE.md).
 * ARQUITECTURA: Dades pures. **negreta** la posa Comu.frase.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return {
        titol: 'Taules',
        inici: {
            titol: 'Tres minuts de taules',
            lema: 'Només et preguntarà les que et costen.',
            primer: 'El primer dia les tasta totes, per saber quines tens.',
            comenca: 'Comença',
            jaesta: 'Per avui ja està. Torna demà.',
            taula: 'La teva taula',
            peu: "Cada producte hi surt quan ja te'l saps.",
            compte: n => (n === 36 ? 'Te les saps totes.' : `Te'n saps ${n} de 36.`),
        },
        sessio: {
            surt: 'Plega',
            nosel: 'No ho sé',
            comprova: 'Comprova',
            anterior: (a, b, p) => `${a} · ${b} = ${p} ✓`,
            no: v => `No és ${v}.`,
            noParella: (x, y, p) => `${x} · ${y} fa ${p}.`,
            falta: 'Escriu el resultat.',
            enunciat: { producte: 'Quant fa?', factor: 'Quin nombre hi falta?', parella: 'Quins dos nombres, del 2 al 9?' },
            camp: 'Resposta',
            camp2: 'Segon nombre',
        },
        pista: {
            mes: [(x, y, k) => `Recolza't en ${x} · ${y} i suma-hi ${k}.`, (x, y, k, v) => `${x} · ${y} fa ${v}. Ara suma-hi ${k}.`],
            menys: [(x, y, k) => `Recolza't en ${x} · ${y} i resta-hi ${k}.`, (x, y, k, v) => `${x} · ${y} fa ${v}. Ara resta-hi ${k}.`],
            doble: [(x, y) => `Fes el doble de ${x} · ${y}.`, (x, y, k, v) => `${x} · ${y} fa ${v}. Ara fes-ne el doble.`],
            meitat: [(x, y) => `Fes la meitat de ${x} · ${y}.`, (x, y, k, v) => `${x} · ${y} fa ${v}. Ara fes-ne la meitat.`],
            factor: [(a, p) => `Compta de ${a} en ${a} fins a ${p}.`, (a, p, m) => `${a} · 5 fa ${m}. Continua de ${a} en ${a} fins a ${p}.`],
            factorBaix: (a, p) => `Fes una fila de ${a}, i una altra, i una altra… Quantes en calen per arribar a ${p}?`,
            parella: [a => `Prova amb la taula del ${a}.`, (a, p) => `Un dels dos és el ${a}. Quants ${a} fan ${p}?`],
        },
        final: {
            titol: 'Prou per avui',
            cap: 'Avui no se t’ha resistit cap.',
            costen: 'Aquestes t’han costat. Mira-les un moment: demà tornaran.',
            torna: 'Torna a l’inici',
        },
        codi: {
            titol: 'Guarda el teu progrés',
            explica: "Si l'ordinador s'esborra, amb aquest codi continues on eres.",
            copia: 'Copia el codi',
            copiat: 'Copiat',
            tinc: 'Tinc un codi',
            camp: 'El teu codi',
            recupera: 'Recupera',
            segur: 'Substitueix el progrés que hi ha aquí?',
            fet: 'Fet. Continues on eres.',
            llarg: n => `Un codi té 44 lletres i xifres, i aquest en té ${n}.`,
            lletra: 'Hi ha un signe que no és de cap codi.',
            control: 'Hi ha alguna lletra canviada. Torna a mirar-lo.',
        },
    };
});
