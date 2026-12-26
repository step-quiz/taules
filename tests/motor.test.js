/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: tests/motor.test.js
 * ROL: El planificador, les pistes i el codi. També una simulació: alumnes amb
 *      memòria (l'oblit és exponencial i cada repàs espaiat el frena) que fan la
 *      sessió cada dia. Serveix per veure si els números del planificador tenen
 *      sentit; no diu res de cap alumne de debò.
 * ÚS: node tests/motor.test.js            → proves
 *     node tests/motor.test.js --taula    → a més, la simulació dia per dia
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const P = require('../js/motor/planificador.js');
const Pistes = require('../js/motor/pistes.js');
const Codi = require('../js/motor/codi.js');
const Atzar = require('../js/motor/atzar.js');
const T = require('../js/ui/textos.js');
const D = 20810;
const be = { errors: 0, ajuda: false, ms: 2000 },
    lent = { errors: 0, ajuda: false, ms: 20000 },
    mal = { errors: 1, ajuda: false, ms: 2000 },
    ambPista = { errors: 0, ajuda: true, ms: 2000 };

suite('Els 36 fets');
eq('36, tots diferents', new Set(P.ORDRE).size, 36);
ok('cada un, de 2 a 9 i amb el petit davant', P.ORDRE.every(f => P.parts(f)[0] <= P.parts(f)[1] && P.parts(f).every(x => x >= 2 && x <= 9)));
eq('el 7 · 8 és l’últim gran, el 2 · 2 el primer', [P.ORDRE[0], P.ORDRE.indexOf('7x8') > 28].join(), '2x2,true');

suite('Una resposta');
{
    const cas = (c, r) => {
        const E = P.nouEstat(),
            S = P.novaSessio();
        if (c !== null) E.fets['7x8'] = { c, d: D - 20 };
        P.apunta(E, S, '7x8', r, D);
        return E.fets['7x8'].c;
    };
    eq('primer cop: de pressa 3, lent 1, malament 0, amb pista 0', [be, lent, mal, ambPista].map(r => cas(null, r)).join(), '3,1,0,0');
    eq('bé i de pressa puja', [0, 1, 2, 3, 4, 5].map(c => cas(c, be)).join(), '1,2,3,4,5,5');
    eq('lent es queda', [0, 1, 2, 3, 4, 5].map(c => cas(c, lent)).join(), '1,1,2,3,4,5');
    eq('malament baixa', [0, 1, 2, 3, 4, 5].map(c => cas(c, mal)).join(), '0,0,0,1,1,1');
    const E = P.nouEstat(),
        S = P.novaSessio();
    P.apunta(E, S, '7x8', mal, D);
    P.apunta(E, S, '7x8', be, D);
    P.apunta(E, S, '7x8', be, D);
    eq('el que ha costat avui no puja de l’1', E.fets['7x8'].c, 1);
    eq('i demà torna', P.falten(E.fets['7x8'], D + 1), 0);
}

suite('Què toca ara');
{
    const E = P.nouEstat(),
        S = P.novaSessio(),
        A = Atzar.crea('x');
    E.fets['7x8'] = { c: 0, d: D - 1 };
    E.fets['2x5'] = { c: 5, d: D - 40 };
    E.fets['3x3'] = { c: 4, d: D - 2 };
    eq('primer, la caixa més baixa', P.tria(E, S, D, A), '7x8');
    P.apunta(E, S, '7x8', mal, D);
    eq('després, la que també toca', P.tria(E, S, D, A), '2x5');
    P.apunta(E, S, '2x5', be, D);
    const n1 = P.tria(E, S, D, A);
    ok('la que no toca no surt: n’entra una de nova', !E.fets[n1]);
    P.apunta(E, S, n1, be, D);
    P.apunta(E, S, P.tria(E, S, D, A), be, D);
    eq('la fallada torna al cap de 3 preguntes', P.tria(E, S, D, A), '7x8');
}
{
    const E = P.nouEstat();
    P.ORDRE.forEach(f => (E.fets[f] = { c: 5, d: D }));
    eq('si no toca res, res', P.tria(E, P.novaSessio(), D, Atzar.crea(1)), null);
    const formes = f => Array.from({ length: 12 }, (_, i) => P.forma(E, f, Atzar.crea(i + 1)).tipus);
    ok('la caixa 5 demana la parella, si només n’hi ha una', formes('7x8').every(t => t === 'parella') && formes('3x8').every(t => t === 'factor'));
}
eq('dades estranyes', JSON.stringify([null, {}, { versio: 1, fets: { '7x8': { c: 9, d: 1 }, zz: { c: 1, d: 1 }, '3x3': { c: 2, d: D + 50 } } }].map(x => P.valida(x, D).fets)), `[{},{},{"3x3":{"c":2,"d":${D}}}]`);

suite('Pistes');
{
    let bones = true,
        textos = true,
        mai = true;
    for (let k = 0; k < 40; k++) {
        const A = Atzar.crea(k + 1),
            E = P.nouEstat();
        P.ORDRE.forEach(f => A.real() < 0.6 && (E.fets[f] = { c: A.enter(0, 5), d: D }));
        P.ORDRE.forEach(f => {
            const [a, b] = P.parts(f);
            for (const [x, y] of [[a, b], [b, a]]) {
                Pistes.totes(x, y).forEach(p => (bones = bones && Pistes.resultat(p) === a * b));
                const p = Pistes.pista(E, x, y);
                const t = T.pista[p.mena].map(g => g(p.base[0], p.base[1], p.k, p.valor));
                textos = textos && t.every(z => z && !/undefined|null/.test(z));
                mai = mai && !t.some(z => new RegExp(`\\b${a * b}\\b`).test(z));
            }
        });
    }
    ok('seguir qualsevol pista porta al resultat', bones);
    ok('cada mena té els seus textos', textos);
    ok('cap pista no diu el resultat', mai);
    const E = P.nouEstat();
    E.fets['7x7'] = { c: 5, d: D };
    const p = Pistes.pista(E, 7, 8);
    eq('qui sap 7 · 7 s’hi recolza per al 7 · 8', [p.mena, p.base.join('·'), p.k].join(' '), 'mes 7·7 7');
}

suite('Codi');
{
    let bo = true;
    for (let k = 0; k < 200; k++) {
        const A = Atzar.crea(k + 7),
            E = P.nouEstat(),
            avui = Codi.DIA0 + A.enter(0, 2000);
        P.ORDRE.forEach(f => {
            if (A.real() < 0.8) {
                const c = A.enter(0, 5);
                E.fets[f] = { c, d: avui - A.enter(0, P.INTERVAL[c]) };
            }
        });
        const r = Codi.llegeix(Codi.escriu(E, avui));
        bo = bo && r.ok && r.dia === avui && JSON.stringify(P.ORDRE.map(f => r.E.fets[f] || 0)) === JSON.stringify(P.ORDRE.map(f => E.fets[f] || 0));
    }
    ok('200 progressos escrits i tornats a llegir, iguals', bo);
    const t = Codi.escriu(P.nouEstat(), D);
    eq('44 signes, en grups de 4', [t.replace(/-/g, '').length, t.split('-').length].join(), '44,11');
    ok('en minúscules, amb espais i amb O en lloc de 0', Codi.llegeix(t.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o')).ok);
    let caces = 0;
    const s = t.replace(/-/g, '');
    for (let i = 0; i < 44; i++) {
        const c = s[i] === '7' ? '8' : '7';
        if (!Codi.llegeix(s.slice(0, i) + c + s.slice(i + 1)).ok) caces++;
    }
    eq('una lletra canviada: sempre es detecta', caces, 44);
    eq('errors', [Codi.llegeix('ABC').error, Codi.llegeix('?'.repeat(44)).error].join(), 'llarg,lletra');
    ok('cada error té text', ['lletra', 'control'].every(k => typeof T.codi[k] === 'string'));
}

suite('Simulació: un trimestre de sessions');
{
    /** Un alumne: per a cada fet, quant li dura (dies) i quan el va veure. oblit < 1: li costa més. */
    function alumne(llavor, sapDInici, aprèn) {
        const A = Atzar.crea(llavor),
            mem = {};
        P.ORDRE.forEach((f, i) => (mem[f] = { dura: A.real() < sapDInici - i / 80 ? 500 : 0.3, vist: D - 30 }));
        return {
            respon(f, ara) {
                const m = mem[f],
                    sap = A.real() < Math.exp(-(ara - m.vist) / m.dura) * 0.98;
                const ms = sap ? 1800 + 2500 * A.real() : 5000 + 6000 * A.real();
                // recordar-lo quan ja costava el fixa més; no recordar-lo, amb la pista, també ajuda una mica
                m.dura = sap ? Math.min(200, m.dura * (1 + aprèn * Math.min(1.5, 0.3 + (ara - m.vist) / m.dura))) : Math.max(0.4, m.dura * 1.3 + 0.5);
                m.vist = ara;
                return { errors: sap ? 0 : 1, ajuda: false, ms };
            },
            sap: ara => P.ORDRE.filter(f => Math.exp(-(ara - mem[f].vist) / mem[f].dura) > 0.85).length,
        };
    }
    const taula = process.argv.includes('--taula');
    const R = [
        ['en sap la meitat', 0.6, 1.2],
        ['en sap poques', 0.25, 1],
        ['li costa molt', 0.15, 0.6],
    ].map(([nom, sap, aprèn], k) => {
        const al = alumne(k + 3, sap, aprèn),
            E = P.nouEstat(),
            A = Atzar.crea(k + 99);
        const inici = al.sap(D + 1);
        let max = 0,
            seguits = 0,
            preguntes = 0,
            vistes = null,
            sessions = 0;
        for (let dia = 0; dia < 90; dia++) {
            if (dia % 7 > 4) continue; // només dies de classe
            const S = P.novaSessio();
            sessions++;
            let abans = null,
                f;
            while (!P.acabada(S) && (f = P.tria(E, S, D + dia, A))) {
                if (f === abans) seguits++;
                abans = f;
                P.apunta(E, S, f, al.respon(f, D + dia + S.torn / 1e4), D + dia);
                preguntes++;
            }
            max = Math.max(max, S.temps);
            if (vistes === null && Object.keys(E.fets).length === 36) vistes = sessions;
            if (taula && dia % 7 === 0) console.log(`    ${nom}, dia ${dia}: ${S.torn} preguntes, ${Math.round(S.temps / 1000)} s, en sap ${al.sap(D + dia)}, caixes ${[0, 1, 2, 3, 4, 5].map(c => P.ORDRE.filter(g => E.fets[g] && E.fets[g].c === c).length).join(' ')}`);
        }
        const fi = al.sap(D + 90),
            dalt = P.ORDRE.filter(f => P.nivell(E, f) === 'sap').length;
        console.log(`    ${nom}: en sabia ${inici}, n'acaba sabent ${fi}; ${dalt} a dalt; ${Math.round(preguntes / sessions)} preguntes per sessió; totes vistes a la sessió ${vistes}`);
        return { inici, fi, max, seguits, vistes, dalt };
    });
    ok('cap sessió passa de 3 minuts i mig', R.every(r => r.max < 210000));
    ok('mai la mateixa dues vegades seguides, si n’hi ha una altra', R.every(r => r.seguits < 8), R.map(r => r.seguits).join());
    ok('totes surten abans de la sessió 12', R.every(r => r.vistes && r.vistes <= 12), R.map(r => r.vistes).join());
    ok('tots tres en saben més al final', R.every(r => r.fi > r.inici + 8));
}
finish('TAULES');
