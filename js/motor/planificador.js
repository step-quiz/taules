/**
 * ============================================================================
 * PROJECTE: taules (Step Quiz, vanilla JS)
 * FITXER: js/motor/planificador.js
 * ROL: Decideix què es pregunta avui. Els 36 FETS són els productes a · b amb
 *      2 ≤ a ≤ b ≤ 9 (7 · 8 i 8 · 7 són el mateix fet).
 *   Cada fet viu en una CAIXA de 0 a 5 i torna al cap de 0, 1, 2, 4, 8 o 16 dies
 *   (repetició espaiada, com les fitxes de Leitner).
 *     bé, de pressa i sense ajuda   puja una caixa (un cop al dia com a molt)
 *     bé, però lent                 es queda on era
 *     malament, o amb pista         baixa: a la 1 si era a la 3 o més; si no, a la 0
 *     el primer cop: de pressa → 3 · lent → 1 · malament → 0
 *   Dins d'una sessió, el que s'ha fallat torna al cap de 3 preguntes i, si llavors
 *   surt bé, un altre cop al cap de 6. Mentre n'hi ha 4 d'aquests a la cua, o 8 en
 *   tot el dia, no entra cap fet nou.
 * ARQUITECTURA: Pur, sense DOM ni rellotge: el dia (un enter) i el temps de cada
 *      resposta els passa qui el crida. Estat, tot serialitzable:
 *        E = { versio: 1, fets: { '7x8': { c, d } }, ritme }   c caixa, d dia que es va veure
 *        S = { torn, cua: [{ f, torn, queden }], vistos: { f: n }, ultim, costen: [], temps }
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    const api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Planificador = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const INTERVAL = [0, 1, 2, 4, 8, 16]; // dies fins que torna, per caixa
    const TORNA = [6, 3]; // preguntes entremig quan queden 1 o 2 repeticions
    const MAX_CUA = 4; // amb tantes de difícils pendents, no n'entra cap de nova
    const MAX_COSTEN = 8; // ni quan ja n'han costat tantes avui
    const DURADA = 180000; // tres minuts de feina
    const MAX_PREGUNTA = 30000; // una pregunta no gasta més temps que això (potser ha deixat l'ordinador)

    const nom = (a, b) => (a <= b ? a + 'x' + b : b + 'x' + a);
    const parts = f => f.split('x').map(Number);
    const producte = f => parts(f)[0] * parts(f)[1];

    // De les fàcils a les difícils: una taula no surt fins que han sortit les d'abans
    const ORDRE = [];
    [2, 5, 3, 4, 9, 6, 8, 7].forEach((t, i, L) => L.slice(0, i + 1).forEach(s => ORDRE.push(nom(s, t))));

    const nouEstat = () => ({ versio: 1, fets: {}, ritme: null });
    const novaSessio = () => ({ torn: 0, cua: [], vistos: {}, ultim: null, costen: [], temps: 0 });

    /** El que es llegeix del navegador, net: tot el que és estrany es descarta. */
    function valida(o, avui) {
        const E = nouEstat();
        if (!o || o.versio !== 1 || !o.fets || typeof o.fets !== 'object') return E;
        ORDRE.forEach(f => {
            const x = o.fets[f];
            if (x && Number.isInteger(x.c) && x.c >= 0 && x.c <= 5 && Number.isInteger(x.d))
                E.fets[f] = { c: x.c, d: Math.min(x.d, avui) }; // un rellotge mal posat no pot deixar un fet al futur
        });
        if (Number.isFinite(o.ritme) && o.ritme > 0) E.ritme = o.ritme;
        return E;
    }

    /** Dies que falten perquè torni (0 o menys: ja toca). */
    const falten = (x, avui) => x.d + INTERVAL[x.c] - avui;

    /** El fet que toca ara, o null si per avui ja no hi ha res. */
    function tria(E, S, avui, atzar) {
        const noUltim = f => f !== S.ultim;
        const aPunt = S.cua.find(q => q.torn <= S.torn && noUltim(q.f));
        if (aPunt) return aPunt.f;
        const enCua = new Set(S.cua.map(q => q.f));
        const toquen = ORDRE.filter(f => E.fets[f] && !S.vistos[f] && !enCua.has(f) && falten(E.fets[f], avui) <= 0);
        if (toquen.length) {
            // primer les caixes baixes i, dins de cada una, les més endarrerides; els empats, a l'atzar
            const clau = {};
            toquen.forEach(f => (clau[f] = [E.fets[f].c, falten(E.fets[f], avui), atzar.real()]));
            toquen.sort((p, q) => clau[p][0] - clau[q][0] || clau[p][1] - clau[q][1] || clau[p][2] - clau[q][2]);
            return toquen.find(noUltim) || toquen[0];
        }
        if (S.cua.length < MAX_CUA && S.costen.length < MAX_COSTEN) {
            const nova = ORDRE.find(f => !E.fets[f] && !S.vistos[f]);
            if (nova) return nova;
        }
        const q = S.cua.find(x => noUltim(x.f));
        return q ? q.f : null;
    }

    /** Hi ha un altre producte de 2 a 9 que faci el mateix? (12, 16, 18, 24 i 36) */
    const ambigu = f => ORDRE.some(g => g !== f && producte(g) === producte(f));

    /**
     * Com es pregunta: el producte (7 · 8 = ?); quan ja se sap, el factor (7 · ? = 56); i quan se
     * sap molt, la parella (56 = ? · ?), si només n'hi ha una.
     */
    function forma(E, f, atzar) {
        const [a, b] = parts(f),
            c = E.fets[f] ? E.fets[f].c : 0,
            gira = atzar.real() < 0.5;
        const [x, y] = gira ? [b, a] : [a, b];
        return { f, tipus: c >= 5 && !ambigu(f) ? 'parella' : c >= 4 ? 'factor' : 'producte', a: x, b: y, p: a * b };
    }

    /** Lent: el doble del ritme de cada alumne, entre 5 i 12 segons. */
    const llindar = E => Math.max(5000, Math.min(12000, 2 * (E.ritme || 3500)));

    /**
     * Una resposta final a una pregunta (l'alumne ja l'ha encertada).
     * r: { errors, ajuda, ms }  errors abans d'encertar-la, si ha demanat pista i el temps fins al primer intent
     * Canvia E i S. Torna el fet que s'ha apuntat.
     */
    function apunta(E, S, f, r, avui) {
        const abans = E.fets[f],
            be = !r.errors && !r.ajuda,
            lent = r.ms > llindar(E),
            primer = !S.vistos[f];
        let c;
        if (!abans) c = !be ? 0 : lent ? 1 : 3;
        else if (!be) c = abans.c >= 3 ? 1 : 0;
        else if (!primer) c = Math.max(1, abans.c); // ja ha costat avui: demà es torna a veure
        else c = lent ? Math.max(1, abans.c) : Math.min(5, abans.c + 1);
        E.fets[f] = { c, d: avui };
        if (be && !lent) E.ritme = E.ritme ? 0.9 * E.ritme + 0.1 * r.ms : r.ms;
        S.vistos[f] = (S.vistos[f] || 0) + 1;
        S.torn++;
        S.ultim = f;
        S.temps += Math.min(MAX_PREGUNTA, r.ms);
        const era = S.cua.find(q => q.f === f),
            queden = !be ? 2 : era ? era.queden - 1 : 0;
        S.cua = S.cua.filter(q => q.f !== f);
        if (queden) S.cua.push({ f, queden, torn: S.torn + TORNA[queden - 1] });
        if (!be && !S.costen.includes(f)) S.costen.push(f);
        return f;
    }

    /** S'ha acabat la sessió? Pel temps (mai a mitja pregunta) o perquè no queda res. */
    const acabada = S => S.temps >= DURADA;

    /** 'sap' (caixa 4 o 5), 'mig' (2 o 3), 'costa' (0 o 1) o 'nova'. */
    function nivell(E, f) {
        const x = E.fets[f];
        return !x ? 'nova' : x.c >= 4 ? 'sap' : x.c >= 2 ? 'mig' : 'costa';
    }

    return {
        ORDRE,
        INTERVAL,
        DURADA,
        nom,
        parts,
        producte,
        nouEstat,
        novaSessio,
        valida,
        falten,
        tria,
        forma,
        llindar,
        apunta,
        acabada,
        nivell,
    };
});
