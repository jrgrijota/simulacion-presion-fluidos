// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE LA ESCENA «PRESIÓN EN FLUIDOS»
//  Pasados del boceto aprobado (capturas/escena-presion/boceto.html) a
//  trazados sobre el lienzo de p5, con las mismas coordenadas: mundo de
//  880 × 540. Una sola vista en todo: corte lateral.
//   · Flechas de presión: rosas y siempre del mismo largo.
//   · Fuerzas: amarillas, con su valor.
//  Usa forma(), R(), E(), T() y anchoT() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a', line: '#2d6996',
    headBg: '#0e2238', headEdge: '#9fb9cc', PR: '#ff8fc7', PRp: '#a3195f', claro: '#dcebf6', acento: '#f2b632',
};
const INK = CO.ink;
const SW = 880, SH = 540;
const RAD = Math.PI / 180;
let KT = 1;                                             // factor de letra en el mundo (en el móvil se dibuja reducido)

Object.assign(GR, {
    aireG:   ['l', [0, 0, 0, 1], [[0, '#0a1626'], [1, '#17344f']]],
    terreno: ['l', [0, 0, 0, 1], [[0, '#1c2a38'], [1, '#0e1822']]],
    modBg:   ['r', [0.45, 0.4, 0.7], [[0, '#1a2e44'], [1, '#0d1824']]],
    vineta:  ['r', [0.5, 0.5, 0.75], [[0, 'rgba(2,8,15,0)'], [0.66, 'rgba(2,8,15,0)'], [1, 'rgba(2,8,15,.45)']]],
    pared:   ['l', [0, 0, 0, 1], [[0, '#0c1c2e'], [1, '#16344f']]],
    focoLab: ['r', [0.5, 0.5, 0.5], [[0, 'rgba(63,143,202,.40)'], [1, 'rgba(63,143,202,0)']]],
    acero:   ['l', [0, 0, 0, 1], [[0, '#dfe8f0'], [0.45, '#9fb0bf'], [1, '#56677a']]],
    aceroV:  ['l', [0, 0, 1, 0], [[0, '#56677a'], [0.3, '#dfe8f0'], [0.6, '#9fb0bf'], [1, '#4a5a6c']]],
    bloque:  ['l', [0, 0, 0, 1], [[0, '#46627a'], [1, '#253a4d']]],
    aceite:  ['l', [0, 0, 0, 1], [[0, '#f2c04e'], [1, '#c8891c']]],
    hg:      ['l', [0, 0, 1, 0], [[0, '#7f8c99'], [0.35, '#f4f7fa'], [0.6, '#b3bfca'], [1, '#6c7985']]],
    hgH:     ['l', [0, 0, 0, 1], [[0, '#eef2f6'], [1, '#7f8c99']]],
    aguaT:   ['l', [0, 0, 1, 0], [[0, '#1f7fd0'], [0.35, '#8fd2ff'], [0.6, '#3fa9ee'], [1, '#165fa3']]],
    aguaH:   ['l', [0, 0, 0, 1], [[0, '#6fc0f5'], [1, '#1f6fb8']]],
    aceiteT: ['l', [0, 0, 1, 0], [[0, '#c8891c'], [0.35, '#ffe08a'], [0.6, '#f2c04e'], [1, '#a66e10']]],
    coche:   ['l', [0, 0, 0, 1], [[0, '#e8554a'], [1, '#a5281b']]],
    furgo:   ['l', [0, 0, 0, 1], [[0, '#f8fafc'], [1, '#a9b8c6']]],
    moto:    ['l', [0, 0, 0, 1], [[0, '#b9cad8'], [1, '#5f7488']]],
    atmCol:  ['l', [0, 0, 0, 1], [[0, '#0a1422'], [0.55, '#173e63'], [1, '#3f8fd0']]],
    banco:   ['l', [0, 0, 0, 1], [[0, '#22394d'], [1, '#0b1826']]],
    brilloS: ['r', [0.5, 0.5, 0.5], [[0, 'rgba(0,200,255,.45)'], [1, 'rgba(0,200,255,0)']]],
    regla:   ['l', [0, 0, 1, 0], [[0, '#f3ead0'], [1, '#d6c99c']]],
    vidrio:  ['l', [0, 0, 1, 0], [[0, 'rgba(191,227,255,.16)'], [0.5, 'rgba(191,227,255,.04)'], [1, 'rgba(191,227,255,.14)']]],
});
Object.keys(LIQUIDOS).forEach(k => { const g = LIQUIDOS[k].g; GR['liq_' + k] = ['l', [0, 0, 0, 1], [[0, g[0]], [0.3, g[1]], [1, g[2]]]]; });

// Atajos
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const elip_ = (cx, cy, rx, ry, o) => forma(E(cx, cy, rx, ry), Object.assign({ bb: [cx - rx, cy - ry, 2 * rx, 2 * ry] }, o));
const f1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',');
const miles = (v) => { const s = String(Math.round(v)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; };   // 11760 → «11 760»
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
function gen(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function disco(x, y, r, fill, op = 1, stroke, sw) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, 2 * Math.PI);
    ctx.globalAlpha = a0 * op;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 1; ctx.setLineDash([]); ctx.stroke(); }
    ctx.globalAlpha = a0;
}
// Capas que no cambian en cada fotograma (fondos), guardadas en un lienzo aparte
const CAPAS = new Map();
function capa(id, clave0, w, h, pinta) {
    const pd = Math.max(1, pixelDensity()), clave = [clave0, pd].join('|');
    let c = CAPAS.get(id);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil(w * pd); cv.height = Math.ceil(h * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS.set(id, c);
    }
    drawingContext.drawImage(c.cv, 0, 0, w, h);
}
// Rayado a 45° del terreno en corte
function rayado(x, y, w, h) {
    recortar(R(x, y, w, h, 0), () => {
        let d = '';
        for (let k = -h; k < w + 20; k += 20) d += `M${x + k} ${y + h}L${x + k + h} ${y}`;
        forma(d, { s: '#33485c', sw: 1.2, op: 0.55 });
    });
}

// ═════════ RÓTULOS ═════════
function llamada(x, y, t, col, an = 'start', op = 1) {
    if (op <= 0.01) return 0;
    const fs = 15 * KT, w = ancho(t, fs, 600) + 22 * KT, h = 28 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y - h / 2, w, h, h / 2), { f: '#06182a', fo: 0.8, s: col, sw: 1.5 });
        T(x0 + w / 2, y + letraLegible(fs) * 0.35, t, { fs, w: 600, a: 'middle', c: col });
    });
    return w;
}
function rotuloEsc(x, y, t, an = 'start', op = 1) {
    const fs = 15 * KT, w = ancho(t, fs, 400, true) + 26 * KT, h = 30 * KT, x0 = an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y, w, h, h / 2), { f: '#06182a', op: 0.72 });
        T(x0 + 13 * KT, y + h * 0.68, t, { fs, c: CO.claro, sys: true });
    });
    return w;
}
// Etiqueta en píldora con sombra (valores de fuerzas, cotas y marcas)
function etiqueta(x, y, t, col, an = 'middle', fs = 16) {
    fs *= KT;
    const w = ancho(t, fs) + 20 * KT, h = letraLegible(fs) + 11 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    forma(R(x0 + 2, y - h / 2 + 3, w, h, h / 2), { f: INK });
    forma(R(x0, y - h / 2, w, h, h / 2), { f: '#0f2338', s: col, sw: 2 });
    T(x0 + w / 2, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: col });
    return w;
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p = (t) => `${x2 - hd * Math.cos(a + t)} ${y2 - hd * Math.sin(a + t)}`;
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a), punta = `M${x2} ${y2}L${p(0.45)}L${p(-0.45)}Z`, palo = `M${x1} ${y1}L${ex} ${ey}`;
    if (borde) { forma(palo, { s: INK, sw: w + 3.5, lc: 'round' }); forma(punta, { f: INK, s: INK, sw: 3.5, lj: 'round' }); }
    forma(palo, { s: col, sw: w, lc: 'round' }); forma(punta, { f: col, s: col, sw: 1, lj: 'round' });
}
const fp = (x1, y1, x2, y2, w = 3, hd = 8) => flecha(x1, y1, x2, y2, CO.PR, w, hd, true);   // flecha de presión
// Sello de papel del momento clave
function selloPapel(x, y, t, sub, t0) {
    const fsT = 23 * KT, fsS = 15.5 * KT;
    const w = Math.max(250 * KT, ancho(t, fsT) + 50 * KT, ancho(sub, fsS, 600) + 40 * KT), h = 82 * KT;
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * RAD, s: salto(t0) }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + 38 * KT, t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + 63 * KT, sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
function bola(x, y, r, col) {
    const ctx = cx2();
    ctx.beginPath(); ctx.arc(x + 1, y + 1.5, r, 0, 6.2832); ctx.fillStyle = 'rgba(7,26,43,.5)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
}
// Cabeza de lectura: valor grande, segunda línea y nota
function cabezaLect(x, y, w, val, sub_, nota, colNota) {
    const h = sub_ ? 68 : 48;
    rect_(x + 3, y + 4, w, h, 13, { f: INK, op: 0.6 });
    rect_(x, y, w, h, 13, { f: CO.headBg, s: CO.headEdge, sw: 2 });
    T(x + w / 2, y + 34, val, { fs: 29 * Math.min(1, KT), w: 700, a: 'middle', c: '#fff' });
    if (sub_) T(x + w / 2, y + 57, sub_, { fs: 16, w: 600, a: 'middle', c: '#cfe3f5', sys: true });
    if (nota) llamada(x + w / 2, y + h + 22, nota, colNota || CO.cam, 'middle');
}
// Lupa del modelo de partículas: cono desde el punto ampliado, círculo y título
function lupa(cx, cy, r, fx, fy, tit, dentro) {
    const a = Math.atan2(fy - cy, fx - cx), n = [-Math.sin(a), Math.cos(a)], b = [cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5];
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(b[0] + n[0] * r * 0.84, b[1] + n[1] * r * 0.84); ctx.lineTo(b[0] - n[0] * r * 0.84, b[1] - n[1] * r * 0.84); ctx.closePath();
    ctx.globalAlpha = a0 * 0.13; ctx.fillStyle = '#bfe9ff'; ctx.fill(); ctx.globalAlpha = a0;
    disco(fx, fy, 5, null, 1, CO.cyan, 2);
    circ_(cx + 5, cy + 7, r, { f: INK, op: 0.5 });
    circ_(cx, cy, r, { f: 'g:modBg' });
    recortar(E(cx, cy, r - 4, r - 4), dentro);
    circ_(cx, cy, r, { s: INK, sw: 9 });
    forma(E(cx, cy, r - 1, r - 1), { s: CO.cyan, sw: 2.2, dash: [10, 7] });
    const tw = ancho(tit, 16) + 30;
    rect_(cx - tw / 2 + 3, cy + r - 5, tw, 32, 16, { f: INK });
    rect_(cx - tw / 2, cy + r - 8, tw, 32, 16, { f: '#0f2c45', s: CO.cyan, sw: 2 });
    T(cx, cy + r + 13.5, tit, { fs: 16, w: 700, a: 'middle', c: CO.txt });
}

// ═════════ MODO 1 · BAJO EL AGUA ═════════
const MPX = 10.5, Y0 = 96, X0P = 60;                    // px por metro, y de la superficie, x del borde izquierdo
const YH = (h) => Y0 + h * MPX, XM = (x) => X0P + x * MPX;
const PARED_PISCINA = `M60 ${Y0}H640V${YH(14)}H560V${YH(18.2)}H694V${YH(21.8)}H560V${YH(40)}H440V${YH(14)}H330V${YH(6)}H60Z`;
function fondoPiscina(liq) {
    capa('piscina', 'p' + liq, SW, SH, () => {
        rect_(0, 0, SW, SH, 0, { f: 'g:aireG' });
        rect_(0, Y0, SW, SH - Y0, 0, { f: 'g:terreno' });
        rayado(0, Y0, SW, SH - Y0);
        forma(PARED_PISCINA, { s: '#8496a6', sw: 16, lj: 'round' });
        forma(PARED_PISCINA, { s: INK, sw: 20, lj: 'round', op: 0.35 });
        forma(PARED_PISCINA, { s: '#8496a6', sw: 13, lj: 'round' });
        forma(`M0 ${Y0}H${SW}`, { s: '#a9b9c7', sw: 5 });
        forma(`M0 ${Y0 + 3}H${SW}`, { s: INK, sw: 2, op: 0.6 });
        forma(PARED_PISCINA, { f: 'g:liq_' + liq, bb: [0, Y0, SW, 420] });
        recortar(PARED_PISCINA, () => {
            for (let d = 5; d < 40; d += 5) forma(`M0 ${YH(d)}H${SW}`, { s: '#fff', sw: 1, op: d % 10 ? 0.07 : 0.16 });
            forma(`M60 ${Y0 + 1.5}H640`, { s: '#d9f1ff', sw: 3, op: 0.9 });
            forma(`M90 ${Y0 + 7}h70M250 ${Y0 + 7}h110M560 ${Y0 + 7}h50`, { s: '#fff', sw: 2, op: 0.35, lc: 'round' });
            // la gruta, algo más oscura hacia el fondo
            forma(R(600, YH(18.2), 94, YH(21.8) - YH(18.2), 0), { f: '#04111c', op: 0.22 });
        });
        // puente del carro
        forma(`M40 ${Y0}V${Y0 - 44}M662 ${Y0}V${Y0 - 44}`, { s: INK, sw: 9 });
        forma(`M40 ${Y0}V${Y0 - 44}M662 ${Y0}V${Y0 - 44}`, { s: '#6f8496', sw: 5 });
        rect_(34, Y0 - 48, 634, 9, 3, { f: 'g:acero', s: INK, sw: 2.5 });
        // persona para la escala (1,8 m)
        disco(716, Y0 - 17, 2.6, '#c8d6e2', 1, INK, 1.4);
        forma(`M713.6 ${Y0 - 13.6}h4.8v7.6l-.6 6h-1.4l-.4-5.4-.4 5.4h-1.4l-.6-6z`, { f: '#c8d6e2', s: INK, sw: 1.4 });
    });
}
function escalaPiscina(m, enGruta_) {
    const o = { fs: 15 * KT, w: 600, c: CO.claro, sys: true };
    [20, 30, 40].forEach(d => { forma(`M434 ${YH(d)}h-10`, { s: CO.claro, sw: 2 }); T(418, YH(d) + 5 * KT, d + ' m', Object.assign({ a: 'end' }, o)); });
    forma(`M324 ${YH(10)}h-10`, { s: CO.claro, sw: 2 }); T(308, YH(10) + 5 * KT, '10 m', Object.assign({ a: 'end' }, o));
    T(8, YH(0) + 22 * KT, '0 m', o);
    if (!m) {
        // con la letra a 15 px reales el rótulo no cabía a la derecha (borde de la vista hacia x = 778): si se sale, va encima de la persona
        { const op = { fs: 15, c: CO.mut, sys: true }, tx = i18n.t('una persona, 1,8 m');
          if (726 + anchoT(tx, op) > 774) T(774, Y0 - 58, tx, Object.assign({ a: 'end' }, op)); else T(726, Y0 - 6, tx, op); }
        if (!enGruta_) T(647, YH(21.8) + 24, i18n.t('gruta'), { fs: 15, w: 600, c: CO.claro, sys: true, a: 'middle' });
    }
}
// Columna equivalente sobre la sonda (y el aire de encima, si se cuenta)
function columnaEncima(xp, yp, conAire, fantasma) {
    if (yp > Y0 + 1) {
        rect_(xp - 13, Y0, 26, yp - Y0, 0, { f: '#fff', op: fantasma ? 0.12 : 0.2 });
        forma(`M${xp - 13} ${Y0}V${yp}M${xp + 13} ${Y0}V${yp}`, { s: '#fff', sw: 1.6, dash: [5, 5], op: 0.85 });
    }
    if (conAire) forma(`M${xp - 13} 0V${Y0 - 52}M${xp + 13} 0V${Y0 - 52}`, { s: '#fff', sw: 1.4, dash: [5, 5], op: 0.55 });
}
function lineaIgualProfundidad(yp, xp) {
    recortar(PARED_PISCINA, () => forma(`M0 ${yp}H${xp - 40}M${xp + 40} ${yp}H${SW}`, { s: '#fff', sw: 1.8, dash: [3, 6], op: 0.8 }));
}
function carroYCable(xc, xp, yp) {
    rect_(xc - 17, Y0 - 52, 34, 17, 5, { f: CO.acento, s: INK, sw: 2.5 });
    disco(xc - 9, Y0 - 35, 3.5, INK); disco(xc + 9, Y0 - 35, 3.5, INK);
    const d = Math.abs(xc - xp) < 1 ? `M${xc} ${Y0 - 34}V${yp - 12}` : `M${xc} ${Y0 - 34}V${yp - 8}Q${xc} ${yp} ${xc + Math.sign(xp - xc) * 8} ${yp}H${xp - Math.sign(xp - xc) * 12}`;
    forma(d, { s: INK, sw: 4, lj: 'round' }); forma(d, { s: CO.acento, sw: 1.8, lj: 'round' });
}
// La sonda: flechas iguales en todas direcciones y una cara sensible que se puede girar
function sonda(xp, yp, ang, flechas, pulso = 0) {
    if (flechas) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; fp(xp + Math.cos(a) * 38, yp + Math.sin(a) * 38, xp + Math.cos(a) * 16, yp + Math.sin(a) * 16, 3.2, 8); }
    circ_(xp, yp, 21 + pulso * 6, { f: 'g:brilloS', op: 0.9 });
    grupo({ x: xp, y: yp, rot: ang }, () => {
        circ_(0, 0, 11.5, { f: 'g:acero', s: INK, sw: 3 });
        forma('M-6.5 -11.5H6.5L4.5 -15.5H-4.5Z', { f: CO.cyan, s: INK, sw: 2, lj: 'round' });      // la cara sensible
        circ_(0, 0, 5.5, { f: '#12283c', s: CO.cyan, sw: 2 });
    });
    disco(xp - 4, yp - 5, 2.2, '#fff', 0.8);
}
function marcaPiscina(x, y, txt) {
    disco(x, y, 6, '#dfe8f0', 1, INK, 2.2);
    etiqueta(x, y - 24 * KT, txt, '#dfe8f0', 'middle', 15);
}
// Modelo de partículas del líquido: empujan a la sonda por todos lados
const MOL_AGUA = (() => { const k = gen(7), out = [], r = 88; for (let gy = -r; gy <= r; gy += 10.5) for (let gx = -r; gx <= r; gx += 10.5) { const x = gx + (k() - 0.5) * 5 + ((Math.round(gy / 10.5) % 2) ? 5 : 0), y = gy + (k() - 0.5) * 5; if (Math.hypot(x, y) < 27) continue; out.push([x, y, k() * 6.28, 0.6 + k() * 0.9]); } return out; })();
function modeloLiquido(cx, cy, r, col, t, ang) {
    MOL_AGUA.forEach(([x, y, f, v]) => bola(cx + x + Math.sin(t * 2.3 * v + f) * 1.5, cy + y + Math.cos(t * 2 * v + f * 1.7) * 1.5, 4.4, col));
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; fp(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56, cx + Math.cos(a) * 27, cy + Math.sin(a) * 27, 2.6, 7); }
    grupo({ x: cx, y: cy, rot: ang }, () => {
        circ_(0, 0, 21, { f: 'g:acero', s: INK, sw: 3 });
        forma('M-11 -21H11L8 -27H-8Z', { f: CO.cyan, s: INK, sw: 2.4, lj: 'round' });
        circ_(0, 0, 10, { f: '#12283c', s: CO.cyan, sw: 2 });
    });
}

// ═════════ MODO 2 · LA PRENSA HIDRÁULICA ═════════
const YF = 392, YP1 = 430, YP2 = 452, YCA = 482, YCB = 504, XG = 610;    // suelo, émbolos en reposo, canal y centro del grande
const PXCM = 0.56;                                                        // px por cm de recorrido
const anchoGrande = (d2) => 100 + 2.5 * d2;
function fondoTaller() {
    capa('taller', 't', SW, SH, () => {
        rect_(0, 0, SW, SH, 0, { f: 'g:pared' });
        elip_(470, 250, 440, 230, { f: 'g:focoLab' });
        rect_(0, YF, SW, SH - YF, 0, { f: 'g:terreno' });
        rayado(0, YF, SW, SH - YF);
        forma(`M0 ${YF}H${SW}`, { s: '#a9b9c7', sw: 5 });
    });
}
const PLATOS = [[50, 92, 22], [20, 78, 19], [10, 68, 16], [5, 60, 13], [2, 46, 11], [1, 36, 9]];
function pesasDe(kg) { const out = []; let r = Math.round(kg); PLATOS.forEach(([m]) => { while (r >= m) { out.push(m); r -= m; } }); return out; }
function pesa(x, y, w, h, t) {
    rect_(x - w / 2, y - h, w, h, 3, { f: 'g:acero', s: INK, sw: 2.4 });
    rect_(x - w / 2 + 4, y - h + 3, w * 0.3, 2.5, 1, { f: '#fff', op: 0.6 });
    if (t && h >= 13) T(x, y - h / 2 + 4.5, t, { fs: 11.5, w: 700, a: 'middle', c: INK, fija: true });
}
function cocheD(x, y) {      // x, y: centro de la base (ruedas apoyadas en y)
    elip_(x, y + 1, 150, 5, { f: '#000', op: 0.35 });
    forma(`M${x - 142} ${y - 22}v-26q0-10 12-13l40-9q22-34 52-36h62q30 2 56 36l46 10q16 4 16 18v20q0 6-8 6h-268q-8 0-8-6z`, { f: 'g:coche', bb: [x - 142, y - 122, 284, 106], s: INK, sw: 4, lj: 'round' });
    forma(`M${x - 80} ${y - 72}q18-26 42-28h34v28zM${x + 6} ${y - 100}h24q24 2 44 28h-68z`, { f: '#bfe3ff', s: INK, sw: 3, lj: 'round' });
    forma(`M${x - 70} ${y - 76}l16-18`, { s: '#fff', sw: 3, op: 0.6, lc: 'round' });
    forma(`M${x - 134} ${y - 52}h262`, { s: '#fff', sw: 2.5, op: 0.28, lc: 'round' });
    forma(`M${x} ${y - 70}v46`, { s: INK, sw: 1.6, op: 0.45 });
    rect_(x + 124, y - 56, 14, 9, 3, { f: '#ffe9a2', s: INK, sw: 2 });
    rect_(x - 142, y - 54, 9, 9, 2, { f: '#ff7a59', s: INK, sw: 2 });
    rect_(x - 28, y - 62, 14, 4, 2, { f: INK, op: 0.6 }); rect_(x + 44, y - 62, 14, 4, 2, { f: INK, op: 0.6 });
    [x - 88, x + 88].forEach(wx => rueda(wx, y - 20, 21));
}
function rueda(x, y, r) {
    circ_(x, y, r, { f: '#18222d', s: INK, sw: 4 });
    circ_(x, y, r - 5, { s: '#2d3b49', sw: 1.4 });
    circ_(x, y, r * 0.45, { f: 'g:acero', s: INK, sw: 2 });
    disco(x, y, 2, INK);
}
function furgonetaD(x, y) {
    elip_(x, y + 1, 162, 5, { f: '#000', op: 0.35 });
    forma(`M${x - 150} ${y - 24}V${y - 122}q0-10 10-10H${x + 66}q12 0 19 9l33 45 22 7q10 3 10 14V${y - 24}q0 6-8 6H${x - 142}q-8 0-8-6z`, { f: 'g:furgo', bb: [x - 150, y - 132, 310, 114], s: INK, sw: 4, lj: 'round' });
    forma(`M${x + 56} ${y - 120}h10q6 0 10 5l26 36h-46z`, { f: '#bfe3ff', s: INK, sw: 3, lj: 'round' });
    forma(`M${x + 64} ${y - 112}l14 18`, { s: '#fff', sw: 3, op: 0.6, lc: 'round' });
    forma(`M${x + 48} ${y - 126}V${y - 26}M${x - 52} ${y - 126}V${y - 26}`, { s: INK, sw: 1.6, op: 0.4 });
    forma(`M${x - 142} ${y - 58}H${x + 150}`, { s: '#5b8fbf', sw: 7, op: 0.55 });
    forma(`M${x - 140} ${y - 124}H${x + 60}`, { s: '#fff', sw: 2.5, op: 0.6, lc: 'round' });
    rect_(x + 146, y - 66, 12, 10, 3, { f: '#ffe9a2', s: INK, sw: 2 });
    rect_(x - 150, y - 70, 8, 14, 2, { f: '#ff7a59', s: INK, sw: 2 });
    rect_(x + 60, y - 70, 14, 4, 2, { f: INK, op: 0.6 });
    [x - 92, x + 100].forEach(wx => rueda(wx, y - 20, 21));
}
function motoD(x, y) {
    elip_(x, y + 1, 96, 4, { f: '#000', op: 0.35 });
    const yr = y - 24;
    forma(`M${x + 64} ${yr}L${x + 36} ${y - 86}`, { s: INK, sw: 9, lc: 'round' }); forma(`M${x + 64} ${yr}L${x + 36} ${y - 86}`, { s: '#c9d5e0', sw: 4.5, lc: 'round' });
    forma(`M${x - 64} ${yr}L${x - 14} ${y - 40}`, { s: INK, sw: 9, lc: 'round' }); forma(`M${x - 64} ${yr}L${x - 14} ${y - 40}`, { s: '#8496a6', sw: 4.5, lc: 'round' });
    rueda(x - 64, yr, 24); rueda(x + 64, yr, 24);
    forma(`M${x - 62} ${yr - 30}q-14-2-22 4`, { s: INK, sw: 7, lc: 'round' }); forma(`M${x - 62} ${yr - 30}q-14-2-22 4`, { s: '#9fb3c4', sw: 3.5, lc: 'round' });
    rect_(x - 22, y - 56, 46, 30, 6, { f: '#3a4856', s: INK, sw: 3 });
    forma(`M${x - 16} ${y - 48}h34M${x - 16} ${y - 41}h34M${x - 16} ${y - 34}h34`, { s: '#6f8496', sw: 2 });
    forma(`M${x - 24} ${y - 30}H${x - 84}`, { s: INK, sw: 9, lc: 'round' }); forma(`M${x - 24} ${y - 30}H${x - 84}`, { s: '#c9d5e0', sw: 4.5, lc: 'round' });
    forma(`M${x - 74} ${y - 68}q8-8 24-8h30q8-12 26-12 20 0 30 16l-8 14q-40 8-74 4-20-2-28-14z`, { f: 'g:moto', bb: [x - 74, y - 90, 112, 36], s: INK, sw: 3.5, lj: 'round' });
    forma(`M${x - 68} ${y - 70}q8-5 20-5h26`, { s: INK, sw: 6, lc: 'round' }); forma(`M${x - 68} ${y - 70}q8-5 20-5h26`, { s: '#2a3440', sw: 3, lc: 'round' });
    forma(`M${x - 6} ${y - 82}q14-6 26 2`, { s: '#fff', sw: 2.5, op: 0.6, lc: 'round' });
    forma(`M${x + 36} ${y - 86}l-12-8M${x + 36} ${y - 86}l10-10`, { s: INK, sw: 5, lc: 'round' });
    circ_(x + 46, y - 80, 7, { f: '#ffe9a2', s: INK, sw: 2.4 });
    rect_(x - 78, y - 74, 9, 6, 2, { f: '#ff7a59', s: INK, sw: 2 });
}
const VEHICULO = { coche: cocheD, furgoneta: furgonetaD, moto: motoD };
// st = { carga, kg, d2, baja (px del émbolo pequeño), sube (px del grande), flechas, kPa, F1, F2, sostiene }
function taller(st, m) {
    fondoTaller();
    const w2 = anchoGrande(st.d2), bx0 = XG - w2 / 2, bx1 = XG + w2 / 2, y1 = YP1 + st.baja, y2 = YP2 - st.sube, yPlat = 288 - st.sube;
    // columnas del elevador (los topes donde descansa la plataforma)
    [456, 764].forEach(x => { rect_(x - 6, 301, 12, YF - 301, 2, { f: 'g:aceroV', s: INK, sw: 2.4 }); rect_(x - 11, 296, 22, 8, 2, { f: '#33485c', s: INK, sw: 2.4 }); });
    // bloque en corte
    rect_(94, YF + 4, 696, 120, 10, { f: INK, op: 0.5 });
    rect_(90, YF, 696, 120, 10, { f: 'g:bloque', s: INK, sw: 4 });
    const hueco = `M150 ${YF - 2}H190V${YCA}H${bx0}V${YF - 2}H${bx1}V${YCB}H150Z`;
    forma(hueco, { f: '#0c1a28', s: INK, sw: 4, lj: 'round' });
    forma(`M150 ${y1 + 14}H190V${YCA}H${bx0}V${y2 + 14}H${bx1}V${YCB}H150Z`, { f: 'g:aceite', bb: [150, YP1, 600, YCB - YP1] });
    forma(`M152 ${y1 + 18}h36M${bx0 + 2} ${y2 + 18}h${w2 - 4}`, { s: '#fff', sw: 2, op: 0.3 });
    if (st.flechas) {
        fp(170, y1 + 36, 170, y1 + 17);
        for (let x = bx0 + 20; x <= bx1 - 16; x += 40) fp(x, y2 + 36, x, y2 + 17);
        for (let x = 216; x < bx0 - 10; x += 52) fp(x, YCB - 20, x, YCB - 1.5, 2.6, 7);
        fp(172, YCB - 11, 152, YCB - 11, 2.6, 7); fp(bx1 - 22, YCB - 11, bx1 - 2, YCB - 11, 2.6, 7);
    }
    // émbolos, vástagos y plataformas
    rect_(150, y1, 40, 14, 2, { f: 'g:acero', s: INK, sw: 3 });
    rect_(bx0, y2, w2, 14, 2, { f: 'g:acero', s: INK, sw: 3 });
    rect_(164, 300 + st.baja, 12, YP1 - 300, 0, { f: 'g:aceroV', s: INK, sw: 2.6 });
    rect_(XG - 26, yPlat + 12, 52, y2 - yPlat - 12, 0, { f: 'g:aceroV', s: INK, sw: 3 });
    rect_(122, 291 + st.baja, 96, 10, 3, { f: 'g:acero', s: INK, sw: 3 });
    rect_(XG - 164, yPlat, 328, 13, 4, { f: CO.acento, s: INK, sw: 3.5 });
    forma(`M${XG - 154} ${yPlat + 4}h308`, { s: '#fff', sw: 2, op: 0.45 });
    let yy = 291 + st.baja; const platos = pesasDe(st.kg);
    platos.forEach(mk => { const [, w, h] = PLATOS.find(p => p[0] === mk); pesa(170, yy, w, h, mk >= 5 ? mk + ' kg' : String(mk)); yy -= h; });
    VEHICULO[st.carga](XG, yPlat);
    // manómetro: marca la presión que añaden las pesas
    forma(`M246 ${YCA}V462`, { s: INK, sw: 9 }); forma(`M246 ${YCA}V462`, { s: '#8fa9be', sw: 4 });
    circ_(246, 436, 27, { f: '#eef5fb', s: INK, sw: 4 }); circ_(246, 436, 27, { s: '#8fa9be', sw: 1.5 });
    for (let i = 0; i <= 8; i++) { const a = (-210 + i * 30) * RAD; forma(`M${246 + Math.cos(a) * 19} ${436 + Math.sin(a) * 19}L${246 + Math.cos(a) * 23.5} ${436 + Math.sin(a) * 23.5}`, { s: INK, sw: i % 2 ? 1.2 : 2.2 }); }
    { const a = (-210 + 240 * Math.min(1, st.kPa / 240)) * RAD; forma(`M246 436L${246 + Math.cos(a) * 18} ${436 + Math.sin(a) * 18}`, { s: '#d13a2c', sw: 3, lc: 'round' }); disco(246, 436, 3.5, INK); }
    if (!m) {
        cabezaLect(282, 404, 160, st.kPaTxt + ' kPa', i18n.t('presión añadida'));
        // fuerzas
        if (st.kg > 0) { flecha(92, 232, 92, 294, CO.cam, 5, 12, true); etiqueta(92, 322, 'F₁ = ' + miles(st.F1) + ' N', CO.cam, 'middle', 16); }
        if (st.F2 > 0) { const largo = limita(40 + 110 * st.F2 / st.peso, 40, 170); flecha(826, YF - 6, 826, YF - 6 - largo, CO.cam, 9, 17, true); etiqueta(872, YF - 34 - largo, 'F₂ = ' + miles(st.F2) + ' N', CO.cam, 'end', 16); }
        T(170, 534, i18n.t('Ø {d} cm · {a} cm²', { d: PRENSA.d1, a: f1(areaCm2(PRENSA.d1), 1) }), { fs: 15, w: 600, a: 'middle', c: CO.claro, sys: true });
        T(XG, 534, i18n.t('Ø {d} cm · {a} cm²: {n} veces más superficie', { d: st.d2, a: miles(areaCm2(st.d2)), n: st.razon }), { fs: 15, w: 600, a: 'middle', c: CO.claro, sys: true });
    }
}
// Los dos émbolos vistos desde arriba: en el grande caben n veces la superficie del pequeño
function desdeArriba(x, y, n) {
    rect_(x, y, 250, 118, 16, { f: '#06182a', fo: 0.8, s: '#2b5f88', sw: 1.5 });
    T(x + 16, y + 24, i18n.t('Los émbolos, desde arriba'), { fs: 15, w: 600, c: CO.mut });
    const Rg = 38, r = Rg / Math.sqrt(n), rp = Math.max(1.6, r * 0.8), cx = x + 112, cy = y + 72;
    disco(x + 34, cy, Math.max(2.4, rp + 1), CO.PR, 1, INK, 1.6);
    circ_(cx, cy, Rg, { f: '#33506a', s: INK, sw: 2.5 });
    recortar(E(cx, cy, Rg - 1, Rg - 1), () => {
        const ctx = cx2(); ctx.fillStyle = CO.PR; ctx.strokeStyle = INK; ctx.lineWidth = rp > 3 ? 1.2 : 0.6;
        for (let i = 0; i < n; i++) { const rr = (Rg - rp - 1) * Math.sqrt((i + 0.5) / n), a = i * 2.39996; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, rp, 0, 6.2832); ctx.fill(); ctx.stroke(); }
    });
    T(x + 34, y + 108, '1', { fs: 15, w: 700, a: 'middle', c: CO.txt });
    T(x + 200, y + 68, i18n.t('superficie'), { fs: 15, a: 'middle', c: CO.mut, sys: true });
    T(x + 200, y + 92, '· ' + n, { fs: 20, w: 700, a: 'middle', c: CO.txt });
}

// ═════════ MODO 3 · EL AIRE PESA (TORRICELLI) ═════════
const YB = 440, YS = 412, XT = 250;                       // banco, superficie del líquido de la cubeta y eje del tubo
const OC = { x: 782, w: 60, yK: (k) => 430 - k * 43.3 };  // la columna «el océano de aire»
const AIRE_OC = (() => { const k = gen(11), out = []; for (let i = 0; i < 300; i++) out.push([k() * 9, 6 + k() * (OC.w - 12), k()]); return out; })();
function fondoLab(lejos) {
    capa('lab', 'l' + lejos, SW, SH, () => {
        rect_(0, 0, SW, SH, 0, { f: 'g:pared' });
        elip_(250, 230, 330, 250, { f: 'g:focoLab' });
        if (lejos) {       // plano alejado: una nave alta, con el suelo y una persona para la escala
            for (let x = 40; x < 720; x += 110) forma(`M${x} 0V${YB}`, { s: '#fff', sw: 1, op: 0.05 });
            rect_(0, YB, SW, SH - YB, 0, { f: 'g:terreno' });
            rayado(0, YB, SW, SH - YB);
            forma(`M0 ${YB}H${SW}`, { s: '#a9b9c7', sw: 5 });
        } else {
            rect_(0, YB, SW, SH - YB, 0, { f: 'g:banco' });
            rect_(-4, YB, SW + 8, 9, 0, { f: '#3b566e', s: INK, sw: 2.5 });
        }
    });
}
// Líquido del tubo y de la cubeta: degradados según el líquido
const TINTE = { mercurio: ['g:hg', 'g:hgH', '#fff'], agua: ['g:aguaT', 'g:aguaH', '#d9f1ff'], aceite: ['g:aceiteT', 'g:aceite', '#fff3c4'] };
// El tubo, dibujado con la boca en (0, 0) y hacia arriba (y negativa). k: px por mm.
// col: altura vertical de la columna (mm); ang: inclinación (rad); lleno: tubo boca arriba antes de darle la vuelta
function tuboVidrio(L, k, a, col, ang, liq, opLiq = 1) {
    const largo = L * k, [gT, , brillo] = TINTE[liq];
    const tubo = `M${-a - 2} 4V${-largo + a}q0-${a + 2} ${a + 2}-${a + 2}t${a + 2} ${a + 2}V4`;
    forma(tubo, { f: 'g:vidrio', bb: [-a - 2, -largo, 2 * a + 4, largo], s: INK, sw: 7 });
    if (col > 0) {
        const s = col * k / Math.cos(ang), tg = Math.tan(ang);
        recortar(`M${-a} 4V${-largo + a}q0-${a} ${a}-${a}t${a} ${a}V4Z`, () => {
            grupo({ op: opLiq }, () => {
                forma(`M${-a} 6V${-s + a * tg}L${a} ${-s - a * tg}V6Z`, { f: gT, bb: [-a, -largo, 2 * a, largo] });
                forma(`M${-a} ${-s + a * tg}L${a} ${-s - a * tg}`, { s: brillo, sw: 1.8 });
            });
        });
    }
    forma(tubo, { s: '#d8efff', sw: 3 });
    forma(`M${-a + 2.5} ${-largo + a + 6}V${-largo + a + 60}`, { s: '#fff', sw: 2, op: 0.4, lc: 'round' });
}
function reglaVertical(x, yBase, k, L, metros) {
    const yTop = yBase - L * k;
    rect_(x, yTop - 6, 22, yBase - yTop + 10, 3, { f: 'g:regla', s: INK, sw: 2.4 });
    const paso = metros ? 500 : 20, grande = metros ? 1000 : 100, rot = metros ? 2000 : 200;
    let d1 = '', d2 = '';
    for (let v = 0; v <= L; v += paso) { const y = yBase - v * k; if (v % grande === 0) d2 += `M${x + 22} ${y}h-12`; else d1 += `M${x + 22} ${y}h-6`; if (v % rot === 0) T(x - 6, y + 5, String(metros ? v / 1000 : v), { fs: 15 * KT, w: 600, a: 'end', c: CO.claro, sys: true }); }
    forma(d1, { s: INK, sw: 1 }); forma(d2, { s: INK, sw: 1.8 });
    T(x - 6, yTop - 12, metros ? 'm' : 'mm', { fs: 15 * KT, a: 'end', c: CO.mut, sys: true });
}
function cubeta(liq, lejos) {
    const [, gH, brillo] = TINTE[liq];
    if (lejos) {
        forma(`M222 ${YS - 8}V${YB - 4}q0 4 4 4h48q4 0 4-4V${YS - 8}`, { f: 'g:vidrio', bb: [222, YS - 8, 56, 36], s: INK, sw: 6, lj: 'round' });
        rect_(225, YS, 50, YB - YS - 3, 0, { f: gH });
        forma(`M222 ${YS - 8}V${YB - 4}q0 4 4 4h48q4 0 4-4V${YS - 8}`, { s: '#d8efff', sw: 2.4, lj: 'round' });
        forma(`M227 ${YS + 1.5}h46`, { s: brillo, sw: 1.6, op: 0.8 });
        return;
    }
    forma(`M170 ${YS - 18}V${YB - 6}q0 6 6 6h148q6 0 6-6V${YS - 18}`, { f: '#bfe3ff', fo: 0.1, s: INK, sw: 7, lj: 'round' });
    rect_(174, YS, 152, YB - 5 - YS, 0, { f: gH });
    forma(`M170 ${YS - 18}V${YB - 6}q0 6 6 6h148q6 0 6-6V${YS - 18}`, { s: '#d8efff', sw: 3, lj: 'round' });
    forma(`M178 ${YS + 2}h144`, { s: brillo, sw: 2, op: 0.8 });
}
function soporteLab(xTuboEn) {
    elip_(300, YB + 1, 74, 5, { f: '#000', op: 0.4 });
    rect_(262, YB - 10, 92, 10, 3, { f: 'g:bloque', s: INK, sw: 3 });
    rect_(302, 14, 8, YB - 24, 0, { f: 'g:aceroV', s: INK, sw: 2.6 });
    [120, 330].forEach(y => { const xt = xTuboEn(y), x0 = Math.min(xt - 13, 298), x1 = Math.max(xt + 13, 314); rect_(x0, y - 5, x1 - x0, 10, 3, { f: '#33485c', s: INK, sw: 2.4 }); rect_(298, y - 9, 16, 18, 3, { f: CO.acento, s: INK, sw: 2.4 }); });
}
function torreLejos() {        // andamio que sujeta el tubo de 12 m, y una persona de 1,8 m
    const yTop = YS - 12000 * 0.0315 - 6;
    forma(`M286 ${YB}V${yTop}M316 ${YB}V${yTop}`, { s: INK, sw: 7 }); forma(`M286 ${YB}V${yTop}M316 ${YB}V${yTop}`, { s: '#6f8496', sw: 3.5 });
    let d = ''; for (let y = YB - 6, i = 0; y > yTop + 20; y -= 42, i++) d += `M286 ${y}H316M${i % 2 ? 286 : 316} ${y}L${i % 2 ? 316 : 286} ${y - 42}`;
    forma(d, { s: '#6f8496', sw: 2.2 });
    for (let y = YB - 60; y > yTop; y -= 84) { forma(`M258 ${y}H286`, { s: INK, sw: 6 }); forma(`M258 ${y}H286`, { s: CO.acento, sw: 3 }); }
    const px = 372, k = 0.0315 * 1000;           // persona: 1,8 m
    disco(px, YB - 1.66 * k, 0.13 * k, '#c8d6e2', 1, INK, 1.6);
    forma(`M${px - 6} ${YB - 1.5 * k}h12l2 ${0.62 * k}h-4.5l-.5 ${0.86 * k}h-2.4l-.6-${0.8 * k}-.6 ${0.8 * k}h-2.4l-.5-${0.86 * k}h-4.5z`, { f: '#c8d6e2', s: INK, sw: 1.6, lj: 'round' });
}
function campana(k) {         // campana de vidrio y bomba de vacío (k: 0 = con aire, 1 = sin aire)
    const d = `M140 ${YB}V78q0-64 116-64t116 64V${YB}`;
    forma(d, { f: '#bfe3ff', fo: 0.05 + 0.03 * k, s: INK, sw: 7, lj: 'round' });
    forma(d, { s: '#d8efff', sw: 3, lj: 'round' });
    forma('M158 300V96q0-30 30-44', { s: '#fff', sw: 3, op: 0.3, lc: 'round' });
    rect_(132, YB - 6, 248, 8, 3, { f: '#33485c', s: INK, sw: 2.4 });
    forma(`M372 ${YB - 40}q24 0 30 12`, { s: INK, sw: 8 }); forma(`M372 ${YB - 40}q24 0 30 12`, { s: '#8496a6', sw: 3.5 });
    rect_(396, YB - 44, 62, 44, 6, { f: 'g:bloque', s: INK, sw: 3 });
    circ_(427, YB - 22, 12, { f: '#eef5fb', s: INK, sw: 2.4 });
    { const a = (-210 + 240 * (1 - k)) * RAD; forma(`M427 ${YB - 22}L${427 + Math.cos(a) * 9} ${YB - 22 + Math.sin(a) * 9}`, { s: '#d13a2c', sw: 2.2, lc: 'round' }); }
}
// El océano de aire: columna de atmósfera con los lugares y la altitud actual
function oceanoAire(altM, valor, m) {
    const X0 = OC.x, XW = OC.w, yK = OC.yK;
    if (!m) T(X0 + XW, 24, i18n.t('El océano de aire'), { fs: 16, w: 600, a: 'end', c: CO.txt });
    rect_(X0 + 4, yK(9) + 5, XW, yK(0) - yK(9), 8, { f: INK, op: 0.5 });
    rect_(X0, yK(9), XW, yK(0) - yK(9), 8, { f: 'g:atmCol', s: INK, sw: 3 });
    const ctx = cx2(); ctx.fillStyle = 'rgba(223,241,255,.85)'; ctx.beginPath();
    AIRE_OC.forEach(([km, dx, u]) => { if (u < mmAtmMedia(km * 1000) / 760) { ctx.moveTo(X0 + dx + 1.9, yK(km)); ctx.arc(X0 + dx, yK(km), 1.9, 0, 6.2832); } });
    ctx.fill();
    LUGARES.forEach(l => {
        const y = yK(l.m / 1000), aqui = Math.abs(l.m - altM) < 0.5;
        forma(`M${X0} ${y}h-10`, { s: CO.claro, sw: 2 });
        const wv = T_(X0 - 16, y + 5 * KT, valor(l.mm), { fs: 15 * KT, w: 700, a: 'end', c: aqui ? CO.cam : CO.claro, sys: true });
        if (!m) T(X0 - 26 - wv, y + 5, i18n.t(l.nombre), { fs: 15, w: 600, a: 'end', c: aqui ? '#fff' : CO.claro, sys: true });
    });
    const ya = yK(altM / 1000);
    forma(`M${X0 + XW + 16} ${ya - 9}l-14 9 14 9z`, { f: CO.cyan, s: INK, sw: 2.5, lj: 'round' });
    forma(`M${X0} ${ya}H${X0 + XW}`, { s: CO.cyan, sw: 1.6, op: 0.9 });
}
function T_(x, y, s, o) { T(x, y, s, o); return anchoT(s, o); }
// Modelo: moléculas del aire que chocan con la superficie del líquido. No rebotan en el borde de la lupa: cruzan y entran otras.
const MOL_AIRE = (() => { const k = gen(3), out = []; for (let i = 0; i < 20; i++) out.push({ x: k() * 2 - 1, y: k() * 1.5 - 1, a: k() * 6.28, v: 0.5 + k() * 0.6, o2: i % 5 === 4, g: k() * 6.28 }); return out; })();
function modeloAire(cx, cy, r, t, frac, liq, flechas) {
    const ys = cy + r * 0.52, [, gH, brillo] = TINTE[liq];
    const n = Math.round(MOL_AIRE.length * frac), choques = [];
    MOL_AIRE.slice(0, n).forEach(mo => {
        // van en línea recta; al llegar a la superficie del líquido rebotan (es ahí donde empujan)
        const alto = r * 1.35, per = 2 * alto, vx = Math.cos(mo.a) * mo.v * 60, vy = (0.6 + Math.abs(Math.sin(mo.a))) * mo.v * 60;
        const ancho_ = 2.3 * r, x = ((mo.x * r + r * 1.15 + vx * t) % ancho_ + ancho_) % ancho_ - r * 1.15;
        const fase = ((mo.y * r + vy * t) % per + per) % per, yy = fase < alto ? fase : per - fase;      // baja y sube
        const y = ys - 6 - (alto - yy);
        if (alto - yy < 9) choques.push(cx + x);
        const col = mo.o2 ? '#e2574c' : '#4f86e8', g = mo.g + t * 1.5 * mo.v;
        bola(cx + x - Math.cos(g) * 3.6, y - Math.sin(g) * 3.6, 4.6, col); bola(cx + x + Math.cos(g) * 3.6, y + Math.sin(g) * 3.6, 4.6, col);
    });
    rect_(cx - r, ys, 2 * r, r, 0, { f: gH });
    forma(`M${cx - r} ${ys}h${2 * r}`, { s: brillo, sw: 2 });
    if (flechas) choques.forEach(x => fp(x, ys - 24, x, ys - 2, 2.6, 7));
}
// Piensa y comprueba: tarjeta de la columna derecha (sigue al tema)
function numeroPiensa(x, y, n) {
    disco(x, y, 10, THEME.piensaTit, 1, THEME.fun ? INK : null, 2);
    T(x, y + 4.6, String(n), { fs: 13, w: 700, a: 'middle', c: THEME.piensaNum, fija: true });
}
