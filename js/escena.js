// ═══════════════════════════════════════════════════════════════════
//  ESCENA DE «PRESIÓN EN FLUIDOS» (plantilla v1.1)
//  Común: js/escena-comun.js, js/arranque-comun.js, js/dibujo-comun.js, js/retos-comun.js.
//  Física y datos (con su fuente): js/fisica.js. Dibujos del boceto aprobado: js/dibujo.js.
//
//  Retícula «escena grande»: tarjeta de la escena de 880 × 680 a la izquierda
//  (mundo de 540 arriba y mandos debajo) y columna de 434 a la derecha con el
//  panel de estado, una gráfica ampliable y «Piensa y comprueba».
//  Móvil: una columna de 370 (escena → mandos → panel → gráfica → preguntas).
//
//  Modo 1, «Bajo el agua»: una sonda en una piscina de buceo dibujada a escala.
//  Modo 2, «La prensa hidráulica»: un elevador de taller en corte.
//  Modo 3, «El aire pesa»: el experimento de Torricelli y el océano de aire.
// ═══════════════════════════════════════════════════════════════════
let CV_W = 1330, CV_H = 680;       // usados por arranque-comun.js
let ESC_MOVIL = null;
let LAY = null;
const MODOS = ['agua', 'prensa', 'aire'];

// Dónde puede estar el centro de la sonda (m): la piscina menos el radio de la sonda
const ZONAS = [[1.2, 54.0, 0, 4.8], [26.9, 54.0, 0, 12.8], [37.4, 46.4, 0, 39], [37.4, 59.2, 19.4, 20.6]];
const H_MAX = 39, X_POZO = 42;

const S = {
    modo: 'agua', zoom: null, tag: '', tagT0: 0, t: 0,
    selloK: '', selloT0: 0, selloHasta: 0, selloTxt: null, selloVisto: '',
    // Bajo el agua
    liq: 'agua', x: X_POZO, h: 0, xV: X_POZO, hV: 0, total: true, flechas: true, columna: true, giro: 0, giroV: 0, marcas: [], arrastra: false,
    // La prensa
    carga: 'coche', kg: 0, d2: 40, flechasP: true, emb: 0, sube: 0, subeV: 0, bombT: -9, avisoT: -9,
    // El aire pesa
    tubo: 'mercurio', alt: 0, inc: 0, incV: 0, ancho: false, flechasA: true, vacio: false, kAire: 1, fase: 'lleno', faseT: 0, col: 0,
};

// Colores de cada tema para lo que rodea a la escena (texto del panel, curvas en el papel)
const TEMA_PROPIO = {
    pizarra:   { gSonda: '#a3195f', gMedia: '#3d6f9c', ejePapel: '#6f8aa1', cursor: '#00c8ff', mut: '#b5d3ec', linea: '#2d6996', tagNeutro: '#9fc4e0', gPunto: '#ffd84a', piensaBg: '#0e2b45', piensaTit: '#ffd84a', piensaNum: '#071a2b', barra1: '#2a8fd6', barra2: '#d99a1c', barraBg: '#c3d6e6', nota: '#8a5a00' },
    dia:       { gSonda: '#a3195f', gMedia: '#3d6f9c', ejePapel: '#6f8aa1', cursor: '#0369a1', mut: '#3f5f7a', linea: '#a9c6de', tagNeutro: '#9fc4e0', gPunto: '#ffd84a', piensaBg: '#f7fbff', piensaTit: '#9a4708', piensaNum: '#ffffff', barra1: '#2a8fd6', barra2: '#d99a1c', barraBg: '#c3d6e6', nota: '#8a5a00' },
    marca:     { gSonda: '#be185d', gMedia: '#475569', ejePapel: '#94a3b8', cursor: '#0369a1', mut: '#475569', linea: '#cbd5e1', tagNeutro: '#cbd5e1', gPunto: '#facc15', piensaBg: '#ffffff', piensaTit: '#6d28d9', piensaNum: '#ffffff', barra1: '#0369a1', barra2: '#c2410c', barraBg: '#d5e1ec', nota: '#a16207' },
    contraste: { gSonda: '#ff8fc7', gMedia: '#ffffff', ejePapel: '#ffffff', cursor: '#00ffff', mut: '#dddddd', linea: '#ffff00', tagNeutro: '#ffffff', gPunto: '#ffff00', piensaBg: '#000000', piensaTit: '#ffff00', piensaNum: '#000000', barra1: '#00ffff', barra2: '#ffff00', barraBg: '#333333', nota: '#ffff00' },
};

// ═════════ RETÍCULA ═════════
function calcularEscena() {
    const movil = esMovil(), cambia = movil !== ESC_MOVIL;
    ESC_MOVIL = movil;
    const antesH = CV_H;
    LAY = movil ? retMovil() : retEscritorio();
    CV_W = LAY.W; CV_H = LAY.H;
    colocarMandos();
    return cambia || antesH !== CV_H;
}
function retEscritorio() {
    return { W: 1330, H: 680, movil: false, esc: { x: 0, y: 0, w: 880, h: 680 }, mundo: { w: 880, h: 540 },
        mandos: { x: 0, y: 540, w: 880, h: 140 }, panel: { x: 896, y: 0, w: 434, h: 262 }, graf: { x: 896, y: 274, w: 434, h: 246 }, piensa: { x: 896, y: 532, w: 434, h: 148 } };
}
const MOV = { s: 370 / 880 };
function retMovil() {
    const HE = Math.round(SH * MOV.s), hM = { agua: 318, prensa: 296, aire: 318 }[S.modo], hP = 286, hG = 250, hQ = 178;
    const y2 = HE + 14, y3 = y2 + hM + 14, y4 = y3 + hP + 14, y5 = y4 + hG + 14;
    return { W: 370, H: y5 + hQ + 6, movil: true, esc: { x: 0, y: 0, w: 370, h: HE }, mundo: { w: 370, h: HE },
        mandos: { x: 0, y: y2, w: 370, h: hM }, panel: { x: 0, y: y3, w: 370, h: hP }, graf: { x: 0, y: y4, w: 370, h: hG }, piensa: { x: 0, y: y5, w: 370, h: hQ } };
}
function colocarMandos() {
    if (!LAY) return;
    const M = LAY.mandos, m = LAY.movil;
    MODOS.forEach(k => colocarSobreLienzo($('mandos-' + k), m ? { x: M.x + 16, y: M.y + 12, w: M.w - 32 } : { x: 24, y: M.y + 9, w: M.w - 48 }, CV_W, CV_H));
    colocarZoom();
}

// ═════════ TARJETAS Y PAPEL ═════════
function tarjetaE(x, y, w, h, r = 24, fill) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, r), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, r), { f: fill || THEME.cardBg, s: THEME.cardEdge, sw: 1.5 });
}
function papel(x, y, w, h) {
    if (THEME.fun) forma(R(x + 4, y + 5, w, h, 16), { f: INK, op: 0.55 });
    forma(R(x, y, w, h, 16), { f: THEME.paper, s: THEME.fun ? INK : THEME.paperLine, sw: THEME.fun ? 2.5 : 1.5 });
}
function ponerSello(k, t, sub, seg = 4.5) {
    if (S.selloVisto === k) return;
    S.selloVisto = k; S.selloK = k; S.selloT0 = millis(); S.selloHasta = S.t + seg; S.selloTxt = [t, sub];
    anunciar({ tag: 'sello-' + k + Date.now(), txt: t + ' ' + sub });
}
const hayLello = () => S.selloK && S.t < S.selloHasta;

// ═════════ MODO 1 · BAJO EL AGUA ═════════
const dentroZona = (x, h) => ZONAS.some(([x0, x1, h0, h1]) => x >= x0 - 1e-6 && x <= x1 + 1e-6 && h >= h0 - 1e-6 && h <= h1 + 1e-6);
function encajarSonda(x, h) {                 // el punto válido más cercano
    if (dentroZona(x, h)) return [x, h];
    let mejor = null;
    ZONAS.forEach(([x0, x1, h0, h1]) => { const cx = limita(x, x0, x1), ch = limita(h, h0, h1), d = Math.hypot(cx - x, ch - h); if (!mejor || d < mejor[2]) mejor = [cx, ch, d]; });
    return [mejor[0], mejor[1]];
}
function fijarProfundidad(h, directo) {
    h = limita(Math.round(h * 10) / 10, 0, H_MAX);
    let x = S.x;
    if (!dentroZona(x, h)) {                  // a esa profundidad, la x más cercana donde hay agua
        let mejor = null;
        ZONAS.forEach(([x0, x1, h0, h1]) => { if (h < h0 - 1e-6 || h > h1 + 1e-6) return; const cx = limita(x, x0, x1); if (mejor == null || Math.abs(cx - x) < Math.abs(mejor - x)) mejor = cx; });
        x = mejor == null ? X_POZO : mejor;
    }
    S.x = x; S.h = h;
    if (directo) { S.xV = x; S.hV = h; }
    uiSonda();
}
function moverSonda(x, h, directo) {
    const q = encajarSonda(x, limita(h, 0, H_MAX));
    S.x = q[0]; S.h = Math.round(q[1] * 10) / 10;
    if (!dentroZona(S.x, S.h)) { const q2 = encajarSonda(S.x, S.h); S.x = q2[0]; S.h = q2[1]; }
    if (directo) { S.xV = S.x; S.hV = S.h; }
    uiSonda();
}
const sondaEnGruta = () => S.xV > 46.5 && S.hV > 18;
const presionEn = (h) => pTotal(LIQUIDOS[S.liq].rho, h, S.total);
const txtAtm = (p) => f1(enAtm(p), 2) + ' atm';
function dejarMarca() {
    if (S.marcas.some(q => Math.hypot(q.x - S.x, q.h - S.h) < 0.6)) return;
    S.marcas.push({ x: S.x, h: S.h });
    if (S.marcas.length > 3) S.marcas.shift();
    anunciar({ tag: 'marca-' + Date.now(), txt: i18n.t('Marca a {h} m: {p}.', { h: f1(S.h, 1), p: txtAtm(presionEn(S.h)) }) });
}
function avanzarAgua(dt) {
    const k = S.arrastra ? 1 : Math.min(1, dt * 9);
    S.xV += (S.x - S.xV) * k; S.hV += (S.h - S.hV) * k;
    if (Math.abs(S.h - S.hV) < 0.005) S.hV = S.h;
    if (Math.abs(S.x - S.xV) < 0.005) S.xV = S.x;
    S.giroV += (S.giro - S.giroV) * Math.min(1, dt * 8);
    const atm = enAtm(presionEn(S.hV)), quieta = S.hV === S.h && !S.arrastra;
    if (S.total && quieta && Math.abs(atm - 2) < 0.006) ponerSello('doble-' + S.liq, i18n.t('¡DOBLE PRESIÓN!'), LIQUIDOS[S.liq].oculto ? i18n.t('{h} m de este líquido = 1 atmósfera', { h: f1(S.h, 1) }) : i18n.t('{h} m {de} = 1 atmósfera', { h: f1(S.h, 1), de: i18n.t(LIQUIDOS[S.liq].de) }));
    else if (Math.abs(atm - 2) > 0.03 && S.selloVisto.startsWith('doble')) { S.selloVisto = ''; S.selloK = ''; }
    // retos
    if (quieta && S.total && S.liq === 'agua' && Math.abs(atm - 3) < 0.006) RETOS_ESCENA.hecho('triple');
    if (quieta && sondaEnGruta() && S.marcas.some(q => q.x < 46.5 && Math.abs(q.h - S.h) < 0.05)) RETOS_ESCENA.hecho('gruta');
    if (quieta && S.total && S.liq === 'misterio' && Math.abs(atm - 2) < 0.006) RETOS_ESCENA.hecho('misterio');
}
function dibujarAgua(m) {
    const L = LIQUIDOS[S.liq], xp = XM(S.xV), yp = YH(S.hV), gruta = sondaEnGruta(), p = presionEn(S.hV);
    fondoPiscina(S.liq);
    if (S.columna) recortar(R(0, 0, SW, SH, 0), () => columnaEncima(xp, yp, S.total, gruta));
    if (S.hV > 0.3) lineaIgualProfundidad(yp, xp);
    escalaPiscina(m, gruta);
    S.marcas.forEach(q => marcaPiscina(XM(q.x), YH(q.h), m ? f1(enAtm(presionEn(q.h)), 2) : txtAtm(presionEn(q.h))));
    carroYCable(gruta ? XM(46.4) : xp, xp, yp);
    sonda(xp, yp, S.giroV, S.flechas);
    if (m) return;
    // rótulos
    if (S.columna) {
        const der = xp < 300, xl = der ? xp + 24 : xp - 22, an = der ? 'start' : 'end';
        if (S.hV >= 2.4) llamada(xl, YH(Math.max(1.4, S.hV * 0.45)), gruta ? i18n.t('equivale a {h} m {de}', { h: f1(S.hV, 1), de: i18n.t(L.de) }) : i18n.t('columna de {h} m {de}', { h: f1(S.hV, 1), de: i18n.t(L.de) }), '#fff', an);
        if (S.total) llamada(xl, 34, i18n.t('y todo el aire de encima'), CO.claro, an);
    }
    if (gruta) llamada(XM(53.6), YH(18.2) - 36, i18n.t('encima hay roca'), CO.claro, 'middle');
    // cabeza de lectura, a la derecha de la piscina
    const yc = limita(yp - 34, 112, SH - 118), atm = enAtm(p);
    forma(`M${xp + 18} ${yp}H704L708 ${yc + 34}`, { s: CO.headEdge, sw: 1.6, lj: 'round' });
    const nota = !S.total ? i18n.t('solo el líquido') : Math.abs(atm - 2) < 0.006 ? i18n.t('el doble que arriba') : Math.abs(atm - 3) < 0.006 ? i18n.t('el triple que arriba') : S.hV < 0.05 ? i18n.t('solo el aire') : '';
    cabezaLect(708, yc, 160, txtAtm(p), f1(enKPa(p), 1) + ' kPa', nota, S.total ? CO.cam : CO.claro);
    // modelo de partículas
    lupa(196, 392, 88, xp - 10, yp + 8, i18n.t(S.liq === 'agua' || S.liq === 'mar' ? 'Modelo: moléculas de agua' : 'Modelo: partículas del líquido'), () => modeloLiquido(196, 392, 88, L.mol, S.t, S.giroV));
    llamada(196, 286, i18n.t('empujan igual por todos lados'), CO.PR, 'middle');
    rotuloEsc(590, 502, i18n.t('piscina dibujada a escala'));
    if (hayLello()) selloPapel(592, 392, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}

// ═════════ MODO 2 · LA PRENSA HIDRÁULICA ═════════
function prensa() {
    const C = PRENSA.cargas[S.carga], razon = Math.round(razonAreas(S.d2)), justas = C.m / razon, peso = C.m * DATOS.g;
    const F1 = S.kg * DATOS.g, pa = pAnadida(S.kg), F2 = F1 * razon;
    const est = S.kg === 0 ? 'sin' : Math.abs(S.kg - justas) < 0.01 ? 'equilibrio' : S.kg < justas ? 'falta' : 'sobra';
    return { C, razon, justas, peso, F1, pa, F2, est, d2cm: PRENSA.carrera / razon };
}
function bombear() {
    const P = prensa();
    if (P.est === 'sin' || P.est === 'falta') { S.avisoT = S.t; anunciar({ tag: 'falta-' + Date.now(), txt: i18n.t('Faltan pesas: la presión no alcanza para levantar la carga.') }); return; }
    if (S.sube >= PRENSA.subeMax - 1e-6) { S.avisoT = S.t; return; }
    if (S.t - S.bombT < 0.24) return;
    S.emb++; S.sube = Math.min(PRENSA.subeMax, S.sube + P.d2cm); S.bombT = S.t;
    uiPrensa();
    if (S.carga === 'coche' && S.sube >= 10 - 1e-6) RETOS_ESCENA.hecho('sube');
}
function soltarCarga() { S.emb = 0; S.sube = 0; }
function avanzarPrensa(dt) {
    const P = prensa();
    if ((P.est === 'sin' || P.est === 'falta') && S.sube > 0) { soltarCarga(); uiPrensa(); }
    S.subeV += limita(S.sube - S.subeV, -dt * 60, dt * 14);
    if (P.est === 'equilibrio') ponerSello('eq-' + S.carga + S.d2, i18n.t('¡EQUILIBRIO!'), i18n.t('{a} kg sostienen {b} kg', { a: S.kg, b: P.C.m }));
    else if (S.selloVisto.startsWith('eq')) { S.selloVisto = ''; S.selloK = ''; }
    if (P.est === 'equilibrio' && S.carga === 'furgoneta' && S.kg === 24) RETOS_ESCENA.hecho('furgoneta');
}
function dibujarPrensa(m) {
    const P = prensa(), u = (S.t - S.bombT) / 0.5, golpe = u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
    const tiembla = S.t - S.avisoT < 0.35 ? Math.sin((S.t - S.avisoT) * 50) * 1.5 : 0;
    taller({ carga: S.carga, kg: S.kg, d2: S.d2, baja: golpe * PRENSA.carrera * PXCM + Math.abs(tiembla), sube: S.subeV * PXCM, flechas: S.flechasP,
        kPa: enKPa(P.pa), kPaTxt: f1(enKPa(P.pa), 1), F1: P.F1, F2: P.F2, peso: P.peso, razon: P.razon }, m);
    if (m) return;
    const yPlat = 288 - S.subeV * PXCM, alto = { coche: 122, furgoneta: 132, moto: 96 }[S.carga];
    llamada(XG, yPlat - alto - 22, i18n.t('{c}: {m} kg · pesa {n} N', { c: i18n.t(P.C.nombre), m: P.C.m, n: miles(P.peso) }), CO.claro, 'middle');
    if (S.kg > 0) llamada(226, 282, i18n.t('pesas: {k} kg', { k: S.kg }), CO.claro);
    if (S.subeV > 0.4) etiqueta(XG - 178, yPlat + 6, '↑ ' + f1(S.subeV, S.subeV < 9.95 ? 1 : 0) + ' cm', CO.cyan, 'end', 15);
    desdeArriba(24, 18, P.razon);
    rotuloEsc(690, 22, i18n.t('esquema sin escala'));
    if (S.t - S.avisoT < 1.6 && (P.est === 'sin' || P.est === 'falta')) llamada(XG, yPlat + 40, i18n.t('no se mueve: faltan pesas'), '#ff8a6a', 'middle');
    if (hayLello()) selloPapel(318, 34, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}

// ═════════ MODO 3 · EL AIRE PESA ═════════
const TB = () => TUBOS[S.tubo];
const kTubo = () => 378 / TB().largo;                     // px por mm: el tubo siempre mide 378 px
const mmAhora = () => mmAire(S.alt) * S.kAire;
const columnaLibre = () => columnaMm(S.tubo, mmAhora());  // sin contar el tope del tubo
const columnaObjetivo = () => Math.min(columnaLibre(), TB().largo * Math.cos(S.incV * RAD));
const txtColumna = (mm) => TB().metros ? f1(mm / 1000, mm < 9950 ? 1 : 1) + ' m' : Math.round(mm) + ' mm';
function darLaVuelta() {
    if (S.fase === 'lleno') { S.fase = 'gira'; S.faseT = S.t; S.col = TB().largo; anunciar({ tag: 'vuelta-' + Date.now(), txt: i18n.t('El tubo se da la vuelta sobre la cubeta.') }); }
    else if (S.fase === 'listo') { S.fase = 'lleno'; S.inc = 0; S.incV = 0; S.vacio = false; S.kAire = 1; S.selloVisto = ''; S.selloK = ''; }
    uiAire();
}
function avanzarAire(dt) {
    S.kAire += limita((S.vacio ? 0 : 1) - S.kAire, -dt * 0.45, dt * 0.45);
    S.incV += (S.inc - S.incV) * Math.min(1, dt * 8);
    const L = TB().largo, obj = columnaObjetivo();
    if (S.fase === 'lleno') S.col = L;
    else if (S.fase === 'gira') { S.col = L; if (S.t - S.faseT > 1.3) { S.fase = 'cae'; S.faseT = S.t; uiAire(); } }
    else if (S.fase === 'cae') {
        const u = S.t - S.faseT;
        S.col = obj + (L - obj) * Math.exp(-3.2 * u) * Math.cos(6 * u);
        if (u > 1.9) { S.fase = 'listo'; S.col = obj; uiAire(); if (S.kAire > 0.99 && columnaLibre() <= obj + 0.5) ponerSello('col-' + S.tubo + S.alt, '¡' + txtColumna(obj) + '!', i18n.t('el aire sostiene la columna {de}', { de: i18n.t(TB().de) })); }
    } else S.col += (obj - S.col) * Math.min(1, dt * 6);
    if (S.fase === 'listo') {
        if (S.alt === 8849 && S.kAire > 0.99 && Math.abs(S.col - obj) < 1) RETOS_ESCENA.hecho('everest');
        if (S.inc > 0 && columnaLibre() >= L * Math.cos(S.incV * RAD) - 0.5 && S.kAire > 0.99) RETOS_ESCENA.hecho('lleno');
        if (S.vacio && S.kAire < 0.02) RETOS_ESCENA.hecho('vacio');
    }
}
function dibujarAire(m) {
    const B = TB(), lejos = B.metros, k = kTubo(), L = B.largo, a = lejos ? (S.ancho ? 8 : 4) : (S.ancho ? 13 : 6), yBoca = YS + (lejos ? 8 : 16);
    const ang = S.incV * RAD, girado = S.fase !== 'lleno' && S.fase !== 'gira';
    fondoLab(lejos ? 1 : 0);
    if (lejos) torreLejos(); else soporteLab((y) => girado ? XT + (yBoca - y) * Math.tan(ang) : XT);
    reglaVertical(214, YS, k, L, lejos);
    oceanoAire(S.alt, (mm) => txtColumna(columnaMm(S.tubo, mm)), m);
    // el tubo: boca arriba y lleno, girando, o ya en la cubeta
    if (girado) { grupo({ x: XT, y: yBoca, rot: ang }, () => tuboVidrio(L, k, a, S.col, ang, S.tubo)); cubeta(S.tubo, lejos); }
    else {
        cubeta(S.tubo, lejos);
        const u = S.fase === 'gira' ? limita((S.t - S.faseT) / 1.3, 0, 1) : 0, e = u * u * (3 - 2 * u), x0 = lejos ? 440 : 420;
        const cx = x0 + (XT - x0) * e, cy = (YB - 2 - L * k / 2) + (yBoca - L * k / 2 - (YB - 2 - L * k / 2)) * e;
        grupo({ x: cx, y: cy, rot: Math.PI * (1 - e) }, () => grupo({ y: L * k / 2 }, () => tuboVidrio(L, k, a, L * 2, 0, S.tubo)));
        if (S.fase === 'lleno' && !m) llamada(x0 + 22, 150, i18n.t('tubo lleno hasta el borde'), CO.claro);
    }
    if (S.vacio || S.kAire < 0.999) { if (!lejos) campana(1 - S.kAire); }
    if (!girado) { if (!m) rotuloFinal(lejos); return; }
    // cota de la altura (en vertical)
    const s = S.col * k / Math.cos(ang), xs = XT + s * Math.sin(ang), ySup = yBoca - S.col * k - (yBoca - YS), llena = S.col >= L * Math.cos(ang) - 0.5 && S.incV > 0.5;
    const yTopCol = YS - S.col * k;
    if (S.col * k > 3) {
        forma(`M112 ${yTopCol}H${Math.min(xs, XT) - a - 6}M112 ${YS}H${lejos ? 218 : 168}`, { s: CO.cam, sw: 1.6, dash: [4, 4] });
        if (S.incV > 0.5) forma(`M${XT + a + 4} ${yTopCol}H${xs - a - 4}`, { s: CO.cam, sw: 1.6, dash: [4, 4] });
        const ym = (yTopCol + YS) / 2;
        if (S.col * k > 70) { flecha(126, ym - 22, 126, yTopCol + 2, CO.cam, 2.4, 9); flecha(126, ym + 22, 126, YS - 2, CO.cam, 2.4, 9); }
        etiqueta(126, S.col * k > 70 ? ym : yTopCol - 20, txtColumna(S.col), CO.cam, 'middle', 17);
    } else etiqueta(126, YS - 24, txtColumna(0), CO.cam, 'middle', 17);
    if (m) return;
    // el aire empuja sobre el líquido de la cubeta
    const hayAire = S.kAire > 0.08;
    if (S.flechasA && hayAire) (lejos ? [232, 268] : [188, 206, 318, 336]).forEach(x => fp(x, YS - 34, x, YS - 3));
    llamada(lejos ? 392 : 352, YS - 22 - (lejos ? 62 : 0), i18n.t(hayAire ? 'aquí empuja el aire' : 'aquí ya no empuja nada'), CO.PR);
    if (lejos) forma(`M384 ${YS - 84}Q330 ${YS - 80} 276 ${YS - 10}`, { s: CO.PR, sw: 1.4, dash: [2, 4] });
    // el vacío de arriba
    const xTop = XT + L * k * Math.sin(ang), yTop = yBoca - L * k * Math.cos(ang);
    if (!llena && (L - S.col / Math.cos(ang)) * k > 14) {
        if (S.incV < 6) { forma(`M${xTop + a + 6} ${yTop + 22}H${XT + 78}`, { s: CO.claro, sw: 1.4, dash: [2, 4] }); llamada(XT + 80, yTop + 22, i18n.t('vacío: nada empuja'), CO.claro); }
        else llamada(xTop - a - 14, yTop + 6, i18n.t('vacío: nada empuja'), CO.claro, 'end');
    } else if (llena) llamada(xTop - a - 14, yTop + 6, i18n.t('ya no queda vacío'), CO.cam, 'end');
    lupa(560, 170, 58, lejos ? 266 : 336, YS - 3, i18n.t('Modelo: el aire'), () => modeloAire(560, 170, 58, S.t, limita(mmAhora() / 760, 0, 1), S.tubo, S.flechasA));
    rotuloFinal(lejos);
    if (hayLello()) selloPapel(396, 292, S.selloTxt[0], S.selloTxt[1], S.selloT0);
}
function rotuloFinal(lejos) {
    rotuloEsc(26, 500, S.tubo === 'mercurio' ? i18n.t('el mercurio es tóxico: hoy este experimento ya no se hace en clase') : i18n.t('plano alejado: el tubo mide 12 m y la persona, 1,8 m'));
}

// ═════════ AVANCE ═════════
function avanzar() {
    const dt = Math.min(deltaTime || 16.7, 50) / 1000;
    S.t += dt;
    if (S.modo === 'agua') avanzarAgua(dt); else if (S.modo === 'prensa') avanzarPrensa(dt); else avanzarAire(dt);
}
function reiniciar() {
    if (S.modo === 'agua') Object.assign(S, { x: X_POZO, h: 0, xV: X_POZO, hV: 0, giro: 0, marcas: [], total: true, flechas: true, columna: true });
    else if (S.modo === 'prensa') Object.assign(S, { kg: 0, d2: 40, emb: 0, sube: 0, flechasP: true });
    else Object.assign(S, { alt: 0, inc: 0, incV: 0, ancho: false, flechasA: true, vacio: false, kAire: 1, fase: 'lleno' });
    S.zoom = null; colocarZoom(); S.selloK = ''; S.selloVisto = '';
    actualizarUI();
    anunciar({ tag: 'reinicio-' + Date.now(), txt: i18n.t('Vuelta al principio.') });
}

// ═════════ PANEL DE ESTADO ═════════
function estadoPanel() { return S.modo === 'agua' ? estadoAgua() : S.modo === 'prensa' ? estadoPrensa() : estadoAire(); }
function estadoAgua() {
    const L = LIQUIDOS[S.liq], h = S.hV, hT = f1(h, 1), pl = pLiquido(L.rho, h), p = presionEn(h), atm = enAtm(p), de = i18n.t(L.de);
    const tag2 = i18n.t(L.nombre) + ' · ' + hT + ' m';
    const eq = S.total ? ['p = ' + i18n.t('p del aire') + ' + ρ · g · h', `p = ${f1(101.3, 1)} kPa + ${f1(enKPa(pl), 1)} kPa = ${f1(enKPa(p), 1)} kPa`]
        : [i18n.t('p del líquido') + ' = ρ · g · h', L.oculto ? `p = ρ · ${f1(9.8, 1)} · ${hT} = ${f1(enKPa(pl), 1)} kPa` : `p = ${L.rho} · ${f1(9.8, 1)} · ${hT} = ${f1(enKPa(pl), 1)} kPa`];
    if (L.oculto && S.total) eq[0] = i18n.t('ρ = ? Dedúcela: mira cuánto suma cada metro');
    if (h < 0.05) return { k: 'sup' + S.total, tag: i18n.t('EN LA SUPERFICIE'), col: '#9ec9ff', tag2,
        msg: S.total ? i18n.t('Aquí todavía no hay líquido encima, pero sí aire: toda la atmósfera empuja con 1 atm, que son 101,3 kPa. Baja la sonda y mira cómo crece la presión.') : i18n.t('En la superficie no hay líquido encima: la presión del líquido es cero. Baja la sonda y mira cómo crece.'), eq };
    if (sondaEnGruta()) return { k: 'gruta', tag: i18n.t('EN LA GRUTA'), col: CO.cam, tag2,
        msg: i18n.t('Encima de la sonda hay roca, no líquido, y marca lo mismo que en el pozo a esta profundidad. La presión no depende de lo que hay justo encima: solo de la profundidad.'), eq };
    if (S.total && Math.abs(atm - 2) < 0.006) return { k: 'doble', tag: i18n.t('DOBLE PRESIÓN'), col: CO.cam, tag2,
        msg: i18n.t('A {h} m, el líquido añade otra atmósfera. La presión equivale al peso de una columna de {h} m {de} más todo el aire de encima, y empuja igual en todas las direcciones.', { h: hT, de }), eq };
    return { k: 'bajo' + S.total, tag: i18n.t(S.total ? 'PRESIÓN TOTAL' : 'SOLO EL LÍQUIDO'), col: S.total ? CO.PR : '#9ec9ff', tag2,
        msg: S.total ? i18n.t('La presión equivale al peso de una columna de {h} m {de} más todo el aire de encima. Empuja igual en todas las direcciones: gira la sonda y lo verás.', { h: hT, de })
            : i18n.t('Sin contar el aire, la presión equivale al peso de una columna de {h} m {de}. Al doble de profundidad, el doble de presión.', { h: hT, de }), eq };
}
function estadoPrensa() {
    const P = prensa(), C = P.C, tag2 = i18n.t(C.nombre) + ' · Ø ' + S.d2 + ' cm', la = i18n.t(C.la), del = i18n.t({ moto: 'de la moto', coche: 'del coche', furgoneta: 'de la furgoneta' }[S.carga]);
    const A1 = f1(areaCm2(PRENSA.d1), 1), eqP = `p = F₁ / A₁ = ${miles(P.F1)} N / ${A1} cm² = ${f1(enKPa(P.pa), 1)} kPa`, jT = f1(P.justas, P.justas % 1 ? 1 : 0);
    if (P.est === 'sin') return { k: 'sin', tag: i18n.t('SIN PESAS'), col: THEME.tagNeutro, tag2,
        msg: i18n.t('Sin pesas, el manómetro marca 0: solo mide la presión que añades tú. La carga descansa en las columnas del elevador. Pon pesas en el émbolo pequeño.'),
        eq: ['p = F₁ / A₁ = 0 kPa', i18n.t('¿Cuántos kilos harán falta?')] };
    if (S.emb > 0) return { k: 'sube', tag: i18n.t('SUBE {n} cm', { n: f1(S.sube, S.sube % 1 ? (S.sube < 10 ? 2 : 1) : 0) }), col: CO.cam, tag2,
        msg: i18n.t('Cada embolada baja el émbolo pequeño 25 cm y sube el grande solo {d} cm: el aceite que sale de un lado es el que entra en el otro. Lo que ganas en fuerza lo pierdes en recorrido.', { d: f1(P.d2cm, P.d2cm % 1 ? 2 : 0) }),
        eq: [i18n.t('Emboladas: {n}', { n: S.emb }), S.sube >= PRENSA.subeMax - 1e-6 ? i18n.t('Arriba del todo: 1 m') : i18n.t('Para subir 1 m hacen falta {n}', { n: Math.ceil(PRENSA.subeMax / P.d2cm - 1e-6) })] };
    if (P.est === 'falta') return { k: 'falta', tag: i18n.t('NO LLEGA'), col: '#ff8a6a', tag2,
        msg: i18n.t('Las pesas añaden {p} kPa al aceite, y el aceite lleva esa presión a todos sus puntos. Sobre el émbolo grande hace {f} N: no alcanza para los {w} N {del}.', { p: f1(enKPa(P.pa), 1), f: miles(P.F2), w: miles(P.peso), del }),
        eq: [eqP, `F₂ = p · A₂ = ${miles(P.F2)} N: ` + i18n.t('faltan {k} kg', { k: f1(P.justas - S.kg, (P.justas - S.kg) % 1 ? 1 : 0) })] };
    if (P.est === 'equilibrio') return { k: 'eq', tag: i18n.t('EQUILIBRIO'), col: CO.cam, tag2,
        msg: i18n.t('El aceite lleva la misma presión a todos sus puntos. Esa presión, sobre un émbolo con {n} veces más superficie, hace una fuerza {n} veces mayor.', { n: P.razon }),
        eq: [eqP, `F₂ = p · A₂ = ${miles(P.F2)} N: ` + i18n.t('el peso {del}', { del })] };
    return { k: 'sobra', tag: i18n.t('SOBRA FUERZA'), col: '#5ee89a', tag2,
        msg: i18n.t('Con {k} kg, el aceite empuja el émbolo grande con más fuerza de la que pesa {la}: al bombear, sube. Habrían bastado {j} kg.', { k: S.kg, la, j: jT }),
        eq: [eqP, `F₂ = p · A₂ = ${miles(P.F2)} N > ${miles(P.peso)} N`] };
}
function estadoAire() {
    const B = TB(), lugar = lugarEn(S.alt), donde = lugar ? (lugar.id === 'mar' ? i18n.t('nivel del mar') : i18n.t(lugar.nombre)) : miles(S.alt) + ' m', tag2 = i18n.t(B.nombre) + ' · ' + donde;
    const de = i18n.t(B.de), el = i18n.t({ mercurio: 'El mercurio', agua: 'El agua', aceite: 'El aceite' }[S.tubo]), col = txtColumna(S.col), mm = Math.round(mmAhora());
    const hm = f1(S.col / 1000, 3), eq = [`p = ρ · g · h = ${miles(Math.round(B.rho / 10) * 10)} · ${f1(9.8, 1)} · ${hm}`, `p = ${miles(Math.round(mmAhora() * DATOS.mmHg / 100) * 100)} Pa = ${f1(mmAhora() / 760, 2)} atm = ${mm} mmHg`];
    if (S.fase === 'lleno') return { k: 'lleno' + S.tubo, tag: i18n.t('TUBO LLENO'), col: THEME.tagNeutro, tag2,
        msg: B.metros ? i18n.t('Un tubo de 12 m, cerrado por un extremo y lleno hasta el borde. Hace falta una nave muy alta para probarlo. ¿Hasta dónde bajará el líquido?')
            : i18n.t('Un tubo de vidrio de 90 cm, cerrado por un extremo y lleno de mercurio hasta el borde. Se tapa, se le da la vuelta y se mete la boca en la cubeta. ¿Se vaciará?'),
        eq: [i18n.t('Pulsa «Dar la vuelta al tubo»'), i18n.t('Así lo hizo Torricelli en 1643')] };
    if (S.fase !== 'listo') return { k: 'cae', tag: i18n.t('EL LÍQUIDO BAJA'), col: THEME.tagNeutro, tag2,
        msg: i18n.t('El líquido empieza a caer, pero no se vacía: el aire de fuera empuja sobre la cubeta y sostiene una columna dentro del tubo.'), eq: [i18n.t('¿Dónde se parará?'), ''] };
    if (S.vacio || S.kAire < 0.98) return { k: 'vacio', tag: i18n.t('SIN AIRE'), col: '#9ec9ff', tag2: i18n.t(B.nombre) + ' · ' + i18n.t('campana de vacío'),
        msg: i18n.t('Al sacar el aire de la campana, cada vez hay menos moléculas que empujen sobre la cubeta y la columna baja. No era el vacío de arriba el que «tiraba»: era el aire el que empujaba.'), eq };
    const llena = S.inc > 0 && columnaLibre() >= B.largo * Math.cos(S.incV * RAD) - 0.5;
    if (llena) return { k: 'llena', tag: i18n.t('TUBO LLENO DEL TODO'), col: CO.cam, tag2,
        msg: i18n.t('Tan inclinado, el final del tubo queda por debajo de la altura que el aire puede sostener: el líquido lo llena entero y ya no queda vacío arriba.'), eq: [i18n.t('El aire podría sostener {h}', { h: txtColumna(columnaLibre()) }), i18n.t('El tubo solo sube hasta {h}', { h: txtColumna(S.col) })] };
    if (S.inc > 0) return { k: 'inc', tag: i18n.t('TUBO INCLINADO'), col: CO.cam, tag2,
        msg: i18n.t('Al inclinar el tubo, el líquido avanza por él, pero su altura medida en vertical no cambia: {h}. Lo que cuenta es la altura, no la longitud de la columna.', { h: col }), eq };
    if (S.ancho) return { k: 'ancho', tag: i18n.t('TUBO ANCHO'), col: CO.cam, tag2,
        msg: i18n.t('En un tubo más ancho cabe más líquido y pesa más, pero el aire también lo empuja sobre más superficie. La columna mide lo mismo: {h}.', { h: col }), eq };
    if (S.alt > 0) return { k: 'alt' + S.tubo, tag: i18n.t('MENOS AIRE ENCIMA'), col: '#9ec9ff', tag2,
        msg: (lugar && lugar.medido ? i18n.t('En la cima del Everest se han medido {mm} mm de mercurio: un tercio que al nivel del mar. Dos tercios del aire quedan por debajo.', { mm: lugar.mm })
            : i18n.t('A {a} m queda menos aire encima: empuja menos y sostiene una columna más baja, de {h}. Al subir, la presión baja deprisa al principio y luego más despacio.', { a: miles(S.alt), h: col })), eq };
    if (B.metros) return { k: 'mar' + S.tubo, tag: i18n.t('MÁS DE 10 METROS'), col: CO.cam, tag2,
        msg: i18n.t('{el} es mucho menos denso que el mercurio: para pesar lo mismo que el aire de encima hace falta una columna de {h}. Por eso ninguna bomba aspira agua desde más de 10 m.', { el, h: col }), eq };
    return { k: 'mar', tag: i18n.t('EL AIRE PESA'), col: CO.cam, tag2,
        msg: i18n.t('El mercurio baja hasta que su columna pesa lo mismo que toda la columna de aire que hay sobre la cubeta. Arriba queda vacío: ahí nada empuja al mercurio.'), eq };
}
function partir(txt, w, o) {
    const pal = pegarUnidades(txt).split(' '), out = []; let l = '';
    for (const p of pal) { const prueba = l ? l + ' ' + p : p; if (l && anchoT(prueba, o) > w) { out.push(l); l = p; } else l = prueba; }
    if (l) out.push(l);
    return out;
}
function dibujarPanel() {
    const Pn = LAY.panel, m = LAY.movil, e = estadoPanel();
    if (e.k !== S.tag) { S.tag = e.k; S.tagT0 = millis(); anunciar({ tag: e.k, txt: e.tag + '. ' + e.msg }); }
    tarjetaE(Pn.x, Pn.y, Pn.w, Pn.h, m ? 22 : 24, THEME.panelBg);
    const px = Pn.x + (m ? 18 : 24), ancho_ = Pn.w - (m ? 36 : 48);
    let fsT = m ? 16 : 17; if (anchoT(e.tag, { fs: fsT, w: 700 }) + 34 > ancho_) fsT = m ? 13.5 : 15.5;
    const tw = anchoT(e.tag, { fs: fsT, w: 700 }) + 34, sal = salto(S.tagT0);
    grupo({ x: px + tw / 2, y: Pn.y + 37, s: sal }, () => {
        if (THEME.fun) forma(R(-tw / 2 + 3, -15, tw, 36, 18), { f: INK });
        forma(R(-tw / 2, -18, tw, 36, 18), { f: e.col, s: INK, sw: 2.5 });
        T(0, 6, e.tag, { fs: fsT, w: 700, a: 'middle', c: INK, fija: fsT < 15 });
    });
    if (e.tag2 && anchoT(e.tag2, { fs: 15, w: 600, sys: true }) < ancho_ - tw - 12) T(Pn.x + Pn.w - (m ? 18 : 24), Pn.y + 43, e.tag2, { fs: 15, w: 600, c: THEME.mut, a: 'end', sys: true });
    const fs = m ? 16.5 : 18.5, lead = m ? 23 : 26;
    let lin = partir(e.msg, ancho_, { fs, w: 500 }), fsM = fs, leadM = lead;
    if (lin.length > 4) { fsM = fs - 1.5; leadM = (4 * lead) / lin.length + (lin.length > 5 ? 2 : 1); lin = partir(e.msg, ancho_, { fs: fsM, w: 500 }); leadM = Math.min(lead - 3.5, (4 * lead + 4) / lin.length); }
    lin.forEach((l, i) => T(px, Pn.y + 88 + i * leadM, l, { fs: fsM, w: 500, c: THEME.text }));
    const ly = Math.max(Pn.y + 88 + lin.length * leadM - 8, Pn.y + 88 + 4 * lead - 8);
    forma(`M${px} ${ly}H${Pn.x + Pn.w - (m ? 18 : 24)}`, { s: THEME.linea, sw: 1.4 });
    e.eq.forEach((q, i) => { let f = m ? 15.5 : 17; if (anchoT(q, { fs: f, w: 600 }) > ancho_) f = m ? 14 : 15.5; T(px, ly + 31 + i * 29, q, { fs: f, w: 600, c: THEME.text, fija: f < 15 }); });
}
function dibujarPiensa() {
    const Q = LAY.piensa, m = LAY.movil, qs = {
        agua: ['A igual profundidad, ¿marca lo mismo en la parte ancha, en el pozo y en la gruta?', '¿A qué profundidad hay 3 atm?', 'Solo el líquido: ¿cuánto marca a 20 m?'],
        prensa: ['Con el émbolo grande de 80 cm, ¿cuántas pesas hacen falta para el coche?', '¿Qué marca el manómetro sin pesas?', '¿Cuántas emboladas suben el coche 1 m?'],
        aire: ['Con agua en vez de mercurio, ¿qué altura tendría la columna?', 'Si inclinas el tubo, ¿cambia la altura?', '¿Qué pasa si sacas el aire de alrededor?'],
    }[S.modo];
    tarjetaE(Q.x, Q.y, Q.w, Q.h, 20, THEME.piensaBg);
    T(Q.x + 22, Q.y + 29, i18n.t('Piensa y comprueba'), { fs: 17, w: 700, c: THEME.piensaTit });
    // letra a 15 px reales: si no caben, se aprieta el interlineado y, en último caso, se enseñan solo las preguntas que caben enteras
    let bloques = qs.map(q => partir(i18n.t(q), Q.w - 62, { fs: 15.5, sys: true }));
    const cabeN = (bs, p) => Q.y + 54 + (bs.reduce((a, b) => a + b.length, 0) - 1) * p + 2 * (bs.length - 1) <= Q.y + Q.h - 8;
    while (bloques.length > 1 && !cabeN(bloques, 17)) bloques = bloques.slice(0, -1);
    const nl = bloques.reduce((a, b) => a + b.length, 0);
    const paso = Math.max(17, Math.min(21, (Q.h - 62 - 2 * (bloques.length - 1)) / Math.max(1, nl - 1)));
    let yy = Q.y + 54;
    bloques.forEach((ls, i) => {
        numeroPiensa(Q.x + 32, yy - 5, i + 1);
        ls.forEach(l => { T(Q.x + 50, yy, l, { fs: 15.5, w: 500, c: THEME.text, sys: true }); yy += paso; });
        yy += 2;
    });}

// ═════════ GRÁFICA Y RECUADRO (en papel, ampliables) ═════════
const CAPAS_GRAF = new Map();
function capaGrafica(x, y, w, h, clave0, pinta) {
    const pd = pixelDensity(), M = 8, clave = [clave0, w, h, temaActual(), pd, ESC_MOVIL].join('|');
    let c = CAPAS_GRAF.get(x + '|' + y);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil((w + 2 * M) * pd); cv.height = Math.ceil((h + 2 * M) * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, (M - x) * pd, (M - y) * pd);
        CTX_FUERA = ctx;
        try { pinta(); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS_GRAF.set(x + '|' + y, c);
        if (CAPAS_GRAF.size > 12) CAPAS_GRAF.delete(CAPAS_GRAF.keys().next().value);
    }
    drawingContext.drawImage(c.cv, x - M, y - M, w + 2 * M, h + 2 * M);
}
// o = { tit, ud, ux, t1, dt, y0, y1, dy, series: [{ pts, c, lab, w, disc }], cursor, puntos: [[t, v, etq]] }
function grafica(x, y, w, h, o, G) {
    const mv = LAY.movil && !G, L = x + (G ? 64 : 50), Rr = x + w - (G ? 24 : 16), Tp = y + (G ? 62 : mv ? 76 : 52), B = y + h - (G ? 34 : 26);
    const X = (t) => L + t / o.t1 * (Rr - L), Y = (v) => B - (v - o.y0) / (o.y1 - o.y0) * (B - Tp);
    const fsE = G ? 15 : 13, fsL = G ? 16 : 14.5;
    const clave = [o.tit, o.ud, o.ux, o.t1, o.dt, o.y0, o.y1, o.dy, G, o.series.map(s => s.lab + s.c + (s.disc ? 'd' : '')).join(',')].join('|');
    capaGrafica(x, y, w, h, clave, () => {
        papel(x, y, w, h);
        T(x + (G ? 22 : 16), y + (G ? 30 : 24), o.tit, { fs: G ? 19 : 15, w: 700, c: THEME.paperInk });
        let rej = '';
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) rej += `M${X(t)} ${Tp}V${B}`;
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) if (Math.abs(v) > 1e-9) rej += `M${L} ${Y(v)}H${Rr}`;
        forma(rej, { s: THEME.paperGrid, sw: 1 });
        forma(`M${L} ${Y(0)}H${Rr}`, { s: THEME.ejePapel, sw: 1.8 });
        for (let t = 0; t <= o.t1 + 1e-9; t += o.dt) if (t < o.t1 - 1e-9) T(X(t), B + (G ? 21 : 17), i18n.num(+t.toFixed(2)), { fs: fsE, a: 'middle', c: THEME.paperInk, sys: true });
        for (let v = o.y0; v <= o.y1 + 1e-9; v += o.dy) T(L - 7, Y(v) + (G ? 5 : 4), f1(+v.toFixed(3), 0), { fs: fsE, a: 'end', c: THEME.paperInk, sys: true });
        T(Rr + 4, B + (G ? 21 : 17), o.ux, { fs: fsE, w: 700, a: 'end', c: THEME.paperInk, sys: true });
        T(L + 2, Tp - (G ? 10 : 8), o.ud, { fs: fsE, w: 600, c: THEME.paperInk, sys: true });
        let lx = Rr - (G ? 50 : mv ? 0 : 34); const yl = Tp - (G ? 14 : mv ? 30 : 12);
        o.series.slice().reverse().forEach(se => {
            const ww = anchoT(se.lab, { fs: fsL, w: 700, sys: true }) + 28; lx -= ww;
            forma(`M${lx} ${yl}h18`, { s: se.c, sw: se.disc ? 2.4 : 4, dash: se.disc ? [5, 4] : null });
            T(lx + 22, yl + letraLegible(fsL) * 0.36, se.lab, { fs: fsL, w: 700, c: se.c, sys: true });
        });
    });
    recortar(R(L - 8, Tp - 10, Rr - L + 16, B - Tp + 18, 0), () => {
        o.series.forEach(se => {
            const p = se.pts; if (!p.length) return;
            let d = '';
            p.forEach((q, i) => { d += (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); });
            if (!se.disc) forma(d, { s: INK, sw: 7, lj: 'round', op: 0.22 });
            forma(d, { s: se.c, sw: se.w || 3.6, lj: 'round', lc: 'round', dash: se.disc ? [7, 5] : null });
            const u = p[p.length - 1];
            if (!se.sinPunto) circ_(X(u[0]), Y(u[1]), G ? 7 : 5, { f: se.c, s: INK, sw: 2 });
            if (G && se.etq) etiquetaPapel(limita(X(u[0]) + 16, L + 70, Rr - 80), Y(u[1]) - 22, se.etq, se.c, 15);
        });
        (o.puntos || []).forEach(([t, v, etq]) => { circ_(X(t), Y(v), G ? 7 : 5.5, { f: THEME.gPunto, s: INK, sw: 2 }); if (G && etq) etiquetaPapel(limita(X(t) - 14, L + 60, Rr - 60), Y(v) - 20, etq, THEME.paperInk, 15); });
    });
    if (o.cursor != null) forma(`M${X(o.cursor)} ${Tp - 4}V${B}`, { s: THEME.cursor, sw: 2.6 });
}
function etiquetaPapel(x, y, lab, col, fs) {
    const w = anchoT(lab, { fs, w: 700, sys: true }) + 18, h = letraLegible(fs) + 10;
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: THEME.paper, s: col, sw: 2 });
    T(x, y + letraLegible(fs) * 0.36, lab, { fs, w: 700, a: 'middle', c: col, sys: true });
}
// «Lo que ganas en fuerza lo pierdes en recorrido»: recuadro de la prensa, dibujado en un marco de 434 × 246
function recorrido(x, y, w, h, o) {
    papel(x, y, w, h);
    const s = Math.min(w / 434, h / 246);
    grupo({ x: x + (w - 434 * s) / 2, y: y + (h - 246 * s) / 2, s }, () => {
        const ink = THEME.paperInk, bx = 18, L = 434 - 36;
        // título: si con la letra a 15 px reales llega al botón de ampliar, en dos líneas y las filas bajan
        const tit = i18n.t('Lo que ganas en fuerza lo pierdes en recorrido'), oTit = { fs: 15, w: 700, c: ink };
        let dy = 0;
        if (anchoT(tit, oTit) * s > (434 - 16 - 46) * s) {
            const pal = tit.split(' '); let a = '';
            while (pal.length && anchoT(a, oTit) < anchoT(tit, oTit) / 2) a += pal.shift() + ' ';
            T(16, 25, a.trim(), oTit); T(16, 43, pal.join(' '), oTit); dy = 12;
        } else T(16, 25, tit, oTit);
        const fila = (yy, t, frac, num, cu) => {
            T(bx, yy, t, { fs: 15.5, w: 600, c: ink, sys: true });
            forma(R(bx, yy + 9, L, 16, 5), { f: THEME.barraBg });
            forma(R(bx, yy + 9, Math.max(6, L * frac), 16, 5), { f: cu, s: ink, sw: 1.6 });
            T(bx, yy + 47, num, { fs: 16, w: 700, c: ink });
        };
        fila(58 + dy, i18n.t('Émbolo pequeño: baja {d} cm', { d: PRENSA.carrera }), 1, o.l1, THEME.barra1);
        fila(128 + dy, i18n.t('Émbolo grande: sube {d} cm', { d: o.d2 }), o.frac, o.l2, THEME.barra2);
        forma(`M${bx} ${246 - 40}H${434 - 18}`, { s: THEME.ejePapel, sw: 1.4 });
        T(bx, 246 - 16, o.nota, { fs: 15.5, w: 700, c: THEME.nota, sys: true });
    });
}
function datosGrafica() {
    if (S.modo === 'agua') {
        const L = LIQUIDOS[S.liq], y1 = Math.ceil(enAtm(pTotal(L.rho, 40, true)) + 0.01), fn = (h) => enAtm(presionEn(h)), lab = L.oculto ? i18n.t('el líquido') : i18n.t('en {l}', { l: i18n.t(L.nombre) });
        return { tipo: 'l', tit: i18n.t(S.total ? 'Presión total y profundidad' : 'Presión del líquido y profundidad'), ud: 'p (atm)', ux: 'h (m)', t1: 40, dt: 10, y0: 0, y1, dy: y1 > 6 ? 2 : 1, cursor: S.hV,
            puntos: S.marcas.map(q => [q.h, fn(q.h), txtAtm(presionEn(q.h))]),
            series: [{ pts: [[0, fn(0)], [40, fn(40)]], c: THEME.gMedia, lab, disc: true, w: 2.4, sinPunto: true }, { pts: [[0, fn(0)], [S.hV, fn(S.hV)]], c: THEME.gSonda, lab: i18n.t('la sonda'), etq: txtAtm(presionEn(S.hV)) }] };
    }
    if (S.modo === 'prensa') {
        const P = prensa(), W = P.F1 * PRENSA.carrera / 100, d2m = P.d2cm / 100, dT = f1(P.d2cm, P.d2cm % 1 ? 2 : 0), mT = String(+d2m.toFixed(4)).replace('.', i18n.lang === 'en' ? '.' : ',');
        return { tipo: 'recorrido', tit: i18n.t('Lo que ganas en fuerza lo pierdes en recorrido'), d2: dT, frac: 1 / P.razon,
            l1: S.kg ? `F₁ · d₁ = ${miles(P.F1)} N · ${f1(0.25, 2)} m = ${miles(W)} J` : i18n.t('Sin pesas no hay fuerza ni trabajo'),
            l2: S.kg ? `F₂ · d₂ = ${miles(P.F2)} N · ${mT} m = ${miles(W)} J` : `F₂ · d₂ = 0 J`,
            nota: i18n.t('Mismo trabajo: la prensa no regala energía.') };
    }
    const km = S.alt / 1000, curva = [], aqui = [];
    for (let i = 0; i <= 90; i++) { const q = i / 10; curva.push([q, mmAtmMedia(q * 1000)]); if (q <= km) aqui.push([q, mmAtmMedia(q * 1000)]); }
    aqui.push([km, mmAtmMedia(S.alt)]);
    return { tipo: 'l', tit: i18n.t('Presión del aire y altitud'), ud: 'p (mmHg)', ux: i18n.t('altitud (km)'), t1: 9, dt: 3, y0: 0, y1: 800, dy: 200, cursor: km,
        puntos: LUGARES.map(l => [l.m / 1000, l.mm, i18n.t(l.nombre) + ': ' + l.mm]),
        series: [{ pts: curva, c: THEME.gMedia, lab: i18n.t('atmósfera media'), disc: true, w: 2.4, sinPunto: true }, { pts: aqui, c: THEME.gSonda, lab: i18n.t('aquí'), etq: Math.round(mmAire(S.alt)) + ' mmHg' }] };
}
function pintarGrafica(z, o, G) { if (o.tipo === 'recorrido') recorrido(z.x, z.y, z.w, z.h, o); else grafica(z.x, z.y, z.w, z.h, o, G); }
function dibujarGraficas() {
    const g = datosGrafica(), m = LAY.movil;
    pintarGrafica(LAY.graf, g, m && S.zoom);
    if (S.zoom && !m) {
        forma(`M0 ${SH}V24Q0 0 24 0H${SW - 24}Q${SW} 0 ${SW} 24V${SH}Z`, { f: THEME.panelBg });
        pintarGrafica({ x: 18, y: 18, w: SW - 36, h: SH - 36 }, g, true);
    }
}
function colocarZoom() {
    if (!LAY) return;
    const z = LAY.graf, m = LAY.movil, b = $('zoom-g1'), c = $('zoom-cerrar');
    if (!b) return;
    colocarSobreLienzo(b, { x: z.x + z.w - 40, y: z.y + 8, w: 28 }, CV_W, CV_H);
    b.setAttribute('aria-pressed', String(!!S.zoom));
    b.hidden = m;                                             // en el móvil la gráfica ya ocupa todo el ancho
    colocarSobreLienzo(c, { x: SW - 18 - 40, y: 26, w: 32 }, CV_W, CV_H);
    c.hidden = m || !S.zoom;
}
function ampliar() {
    S.zoom = S.zoom ? null : 'g1';
    colocarZoom();
    const g = datosGrafica();
    anunciar({ tag: 'zoom-' + S.zoom + '-' + Date.now(), txt: S.zoom ? i18n.t('{g}, ampliada. Esc para volver.', { g: g.tit }) : i18n.t('Gráfica de nuevo en su sitio.') });
}

// ═════════ BUCLE ═════════
function setup() {
    if (document.fonts) { document.fonts.load('600 16px Fredoka'); document.fonts.load('700 16px Fredoka'); }
    calcularEscena();
    pixelDensity(1);
    const cv = createCanvas(CV_W, CV_H);
    cv.parent('canvas-container');
    cv.elt.setAttribute('role', 'img');
    cv.elt.setAttribute('aria-label', i18n.t('Escena en corte lateral. Bajo el agua: una sonda colgada de un puente mide la presión en una piscina de buceo de 40 m con una gruta lateral. La prensa hidráulica: un elevador de taller con un émbolo pequeño con pesas y uno grande con un vehículo. El aire pesa: el tubo de Torricelli sobre una cubeta y una columna de atmósfera con el Everest, el Teide y Madrid. A la derecha, el panel de estado, una gráfica y tres preguntas. Los cambios importantes se leen en voz alta.'));
    frameRate(60);
    iniciarSelectorTema();
    iniciarEventos();
    cambiarModo('agua', true);
    fitCanvas();
    aplicarUrl();
    document.addEventListener('visibilitychange', () => { if (document.hidden) noLoop(); else loop(); });
    if (window.ResizeObserver) new ResizeObserver(colocarSello).observe($('escena'));
    window.addEventListener('resize', colocarSello);
    setTimeout(colocarSello, 50);
}
function draw() {
    actualizarTema(TEMA_PROPIO);
    vigilarRendimiento();
    clear();
    avanzar();
    const m = LAY.movil, E1 = LAY.esc, mundo = { agua: dibujarAgua, prensa: dibujarPrensa, aire: dibujarAire }[S.modo];
    tarjetaE(E1.x, E1.y, E1.w, E1.h, m ? 22 : 24);
    if (!m) {
        if (!S.zoom) recortar(`M0 24A24 24 0 0 1 24 0H${SW - 24}A24 24 0 0 1 ${SW} 24V${SH}H0Z`, () => { KT = 1; mundo(false); rect_(0, 0, SW, SH, 0, { f: 'g:vineta' }); });
        forma(`M0 ${SH}H${SW}`, { s: THEME.cardEdge, sw: 1.5 });
    } else {
        recortar(R(0, 0, LAY.mundo.w, LAY.mundo.h, 22), () => {
            grupo({ s: MOV.s }, () => { KT = 1.9; mundo(true); KT = 1; });
            hudMovil();
        });
        tarjetaE(LAY.mandos.x, LAY.mandos.y, LAY.mandos.w, LAY.mandos.h, 22);
    }
    dibujarPanel();
    dibujarGraficas();
    dibujarPiensa();
    cursorSonda();
}
// En el móvil el mundo se dibuja reducido: la lectura principal va aparte, a tamaño legible
function hudMovil() {
    const W = LAY.mundo.w;
    let txt = '';
    if (S.modo === 'agua') txt = txtAtm(presionEn(S.hV)) + ' · ' + f1(S.hV, 1) + ' m';
    else if (S.modo === 'prensa') { const P = prensa(); txt = f1(enKPa(P.pa), 1) + ' kPa · F₂ = ' + miles(P.F2) + ' N'; }
    else txt = S.fase === 'lleno' ? i18n.t('tubo lleno') : '';
    if (txt) etiqueta(S.modo === 'aire' ? W / 2 : W - 10, S.modo === 'agua' ? LAY.mundo.h - 20 : 20, txt, CO.cam, S.modo === 'aire' ? 'middle' : 'end', 15);
    if (hayLello()) { KT = 0.62; selloPapel(W / 2 - 100, S.modo === 'agua' ? 4 : 44, S.selloTxt[0], S.selloTxt[1], S.selloT0); KT = 1; }
}

// ═════════ ARRASTRAR LA SONDA ═════════
function puntoMundo() { const s = LAY.movil ? MOV.s : 1; return [mouseX / s, mouseY / s]; }
function enLienzo(e) { return e && e.target && e.target.tagName === 'CANVAS'; }
function sobrePiscina(x, y) { return x > 40 && x < 705 && y > Y0 - 30 && y < SH; }
function mousePressed(e) {
    if (S.modo !== 'agua' || S.zoom || !enLienzo(e)) return;
    const [x, y] = puntoMundo();
    if (!sobrePiscina(x, y)) return;
    S.arrastra = true;
    moverSonda((x - X0P) / MPX, (y - Y0) / MPX, true);
    return false;
}
function mouseDragged() {
    if (!S.arrastra) return;
    const [x, y] = puntoMundo();
    moverSonda((x - X0P) / MPX, (y - Y0) / MPX, true);
    return false;
}
function mouseReleased() { S.arrastra = false; }
function cursorSonda() {
    const cv = document.querySelector('#canvas-container canvas'); if (!cv) return;
    let c = '';
    if (S.modo === 'agua' && !S.zoom) { const [x, y] = puntoMundo(); if (sobrePiscina(x, y)) c = S.arrastra ? 'pointer' : Math.hypot(x - XM(S.xV), y - YH(S.hV)) < 30 ? 'pointer' : 'crosshair'; }
    if (cv.style.cursor !== c) cv.style.cursor = c;
}

// ═════════ INTERFAZ ═════════
function marcar(sel, activo, attr = 'aria-checked') { document.querySelectorAll(sel).forEach(b => b.setAttribute(attr, String(activo(b)))); }
function uiSonda() {
    const sl = $('sl-h'); sl.value = String(S.h); pintarRelleno(sl);
    $('val-h').textContent = f1(S.h, 1) + ' m';
    sl.setAttribute('aria-valuetext', f1(S.h, 1) + ' m');
    marcar('[data-h]', x => Math.abs(+x.dataset.h - S.h) < 0.05 && (x.dataset.x ? S.x > 46.5 : true), 'aria-pressed');
}
function uiPrensa() {
    const P = prensa();
    $('nota-bombear').innerHTML = S.emb ? i18n.t('emboladas: {n}', { n: S.emb }) + '<br>' + i18n.t('ha subido {d} cm', { d: f1(S.sube, S.sube % 1 ? (S.sube < 10 ? 2 : 1) : 0) }) : i18n.t('baja el pequeño,') + '<br>' + i18n.t('sube el grande');
    $('btn-bombear').classList.toggle('apagado', P.est === 'sin' || P.est === 'falta');
}
function uiAire() {
    const listo = S.fase === 'listo', b = $('btn-vuelta');
    b.textContent = i18n.t(S.fase === 'lleno' ? 'Dar la vuelta al tubo' : listo ? '↺ Llenar otra vez' : 'Dando la vuelta…');
    b.disabled = S.fase === 'gira' || S.fase === 'cae';
    $('sl-inc').disabled = !listo || S.vacio;
    $('sw-vacio').disabled = !listo || S.tubo !== 'mercurio';
    $('sw-vacio').title = S.tubo !== 'mercurio' ? i18n.t('Solo con mercurio: la campana de vacío no cabe en un tubo de 12 m') : '';
}
function actualizarUI() {
    const b = document.body.classList;
    MODOS.forEach(k => b.toggle('modo-' + k, k === S.modo));
    marcar('[data-modo]', x => x.dataset.modo === S.modo, 'aria-selected');
    marcar('[data-liq]', x => x.dataset.liq === S.liq);
    marcar('[data-carga]', x => x.dataset.carga === S.carga);
    marcar('[data-tubo]', x => x.dataset.tubo === S.tubo);
    marcar('[data-pres]', x => (x.dataset.pres === 'total') === S.total);
    [['sw-flechas', S.flechas], ['sw-columna', S.columna], ['sw-flechas-p', S.flechasP], ['sw-ancho', S.ancho], ['sw-flechas-a', S.flechasA], ['sw-vacio', S.vacio]].forEach(([id, v]) => $(id).setAttribute('aria-checked', String(v)));
    uiSonda();
    $('sl-kg').value = String(S.kg); $('val-kg').textContent = S.kg + ' kg'; $('sl-kg').setAttribute('aria-valuetext', S.kg + ' kg');
    marcar('[data-kg]', x => +x.dataset.kg === S.kg, 'aria-pressed');
    $('sl-d2').value = String(S.d2); $('val-d2').textContent = S.d2 + ' cm';
    const lugar = lugarEn(S.alt);
    $('sl-alt').value = String(Math.round(S.alt / 50)); $('val-alt').textContent = miles(S.alt) + ' m'; $('sl-alt').setAttribute('aria-valuetext', miles(S.alt) + ' m');
    marcar('[data-alt]', x => +x.dataset.alt === S.alt, 'aria-pressed');
    $('sl-inc').value = String(S.inc); $('val-inc').textContent = S.inc + '°';
    ['sl-h', 'sl-kg', 'sl-d2', 'sl-alt', 'sl-inc'].forEach(id => pintarRelleno($(id)));
    uiPrensa(); uiAire();
    escribirFrase();
}
function escribirFrase() {
    let a, c;
    if (S.modo === 'agua') {
        const L = LIQUIDOS[S.liq];
        a = i18n.t('Arrastra la sonda por la piscina.');
        c = L.oculto ? i18n.t('líquido misterio: ¿cuánto suma cada metro?') : i18n.t('cada {m} m {de} suman 1 atm', { m: f1(metrosPorAtm(L.rho), 1), de: i18n.t(L.de) });
    } else if (S.modo === 'prensa') {
        const C = PRENSA.cargas[S.carga];
        a = i18n.t('Pon pesas hasta sostener {la}.', { la: i18n.t(C.la) });
        c = i18n.t('{c} de {m} kg: pesa {n} N', { c: i18n.t(C.nombre), m: C.m, n: miles(C.m * DATOS.g) });
    } else {
        a = i18n.t(S.fase !== 'lleno' ? 'Sube de altitud y mira la columna.' : 'Dale la vuelta al tubo y mira hasta dónde baja.');
        c = i18n.t(S.tubo === 'mercurio' ? 'con agua haría falta un tubo de más de 10 m' : 'el plano se aleja: el tubo mide 12 m');
    }
    $('frase').innerHTML = `<strong>${a}</strong><br><em>${c}</em>`;
}
function cambiarModo(m, forzar) {
    if (m === S.modo && !forzar) return;
    S.modo = m; S.zoom = null; S.selloK = ''; S.selloVisto = ''; S.arrastra = false;
    actualizarUI();
    rehacerComposicion();
    colocarSello();
}
function rehacerComposicion() {
    calcularEscena();
    if (typeof resizeCanvas === 'function' && document.querySelector('#canvas-container canvas')) resizeCanvas(CV_W, CV_H);
    fitCanvas();
}
function fijarLiquido(k) { if (!LIQUIDOS[k]) return; S.liq = k; S.selloVisto = ''; S.selloK = ''; actualizarUI(); }
function fijarCarga(k) { if (!PRENSA.cargas[k]) return; S.carga = k; soltarCarga(); S.subeV = 0; S.selloVisto = ''; S.selloK = ''; actualizarUI(); }
function fijarPesas(kg) { S.kg = limita(Math.round(kg), 0, 120); actualizarUI(); }
function fijarD2(d) { S.d2 = limita(Math.round(d / 8) * 8, 16, 80); soltarCarga(); S.subeV = 0; actualizarUI(); }
function fijarTubo(k) {
    if (!TUBOS[k] || k === S.tubo) return;
    S.tubo = k; S.selloVisto = ''; S.selloK = '';
    if (k !== 'mercurio') { S.vacio = false; S.kAire = 1; }
    S.inc = 0; S.incV = 0;
    if (S.fase !== 'lleno') { S.fase = 'cae'; S.faseT = S.t; S.col = TB().largo; }
    actualizarUI();
}
function fijarAltitud(m) { S.alt = limita(Math.round(m), 0, 8849); S.selloVisto = ''; actualizarUI(); }
function fijarInclinacion(g) { if (S.fase !== 'listo') return; S.inc = limita(Math.round(g), 0, 35); actualizarUI(); }
function interruptor(id, fn) { $(id).addEventListener('click', () => { if ($(id).disabled) return; fn(); actualizarUI(); }); }
function iniciarEventos() {
    document.querySelectorAll('[data-modo]').forEach(b => b.addEventListener('click', () => cambiarModo(b.dataset.modo)));
    document.querySelectorAll('[data-liq]').forEach(b => b.addEventListener('click', () => fijarLiquido(b.dataset.liq)));
    document.querySelectorAll('[data-carga]').forEach(b => b.addEventListener('click', () => fijarCarga(b.dataset.carga)));
    document.querySelectorAll('[data-tubo]').forEach(b => b.addEventListener('click', () => fijarTubo(b.dataset.tubo)));
    document.querySelectorAll('[data-pres]').forEach(b => b.addEventListener('click', () => { S.total = b.dataset.pres === 'total'; S.selloVisto = ''; actualizarUI(); }));
    // Bajo el agua
    $('sl-h').addEventListener('input', (e) => fijarProfundidad(+e.target.value));
    document.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => { if (b.dataset.x) moverSonda(+b.dataset.x, +b.dataset.h); else fijarProfundidad(+b.dataset.h); }));
    $('btn-marca').addEventListener('click', dejarMarca);
    $('btn-girar').addEventListener('click', () => { S.giro += Math.PI / 4; anunciar({ tag: 'giro-' + Date.now(), txt: i18n.t('Sonda girada. Marca lo mismo: {p}.', { p: txtAtm(presionEn(S.h)) }) }); });
    interruptor('sw-flechas', () => { S.flechas = !S.flechas; });
    interruptor('sw-columna', () => { S.columna = !S.columna; });
    // La prensa
    $('sl-kg').addEventListener('input', (e) => fijarPesas(+e.target.value));
    document.querySelectorAll('[data-kg]').forEach(b => b.addEventListener('click', () => fijarPesas(+b.dataset.kg)));
    $('sl-d2').addEventListener('input', (e) => fijarD2(+e.target.value));
    interruptor('sw-flechas-p', () => { S.flechasP = !S.flechasP; });
    { // Bombear: una embolada por pulsación; si se mantiene pulsado, repite
        const b = $('btn-bombear'); let rep = null, espera = null;
        const parar = () => { clearInterval(rep); clearTimeout(espera); rep = espera = null; };
        b.addEventListener('pointerdown', (e) => { if (e.button) return; bombear(); parar(); espera = setTimeout(() => { rep = setInterval(bombear, 260); }, 450); });
        ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => b.addEventListener(ev, parar));
        b.addEventListener('click', (e) => { if (e.detail === 0) bombear(); });           // teclado (Intro o Espacio)
    }
    // El aire pesa
    $('sl-alt').addEventListener('input', (e) => fijarAltitud(Math.min(8849, +e.target.value * 50)));
    document.querySelectorAll('[data-alt]').forEach(b => b.addEventListener('click', () => fijarAltitud(+b.dataset.alt)));
    $('btn-vuelta').addEventListener('click', darLaVuelta);
    $('sl-inc').addEventListener('input', (e) => fijarInclinacion(+e.target.value));
    interruptor('sw-ancho', () => { S.ancho = !S.ancho; });
    interruptor('sw-flechas-a', () => { S.flechasA = !S.flechasA; });
    interruptor('sw-vacio', () => { S.vacio = !S.vacio; if (S.vacio) { S.inc = 0; } anunciar({ tag: 'vacio-' + Date.now(), txt: i18n.t(S.vacio ? 'Una campana cubre el tubo y la bomba saca el aire: la columna baja.' : 'El aire vuelve a entrar: la columna sube.') }); });

    $('btn-reiniciar').addEventListener('click', reiniciar);
    $('check-pantalla').addEventListener('change', (e) => {
        try {
            if (e.target.checked && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
            else if (!e.target.checked && document.fullscreenElement) document.exitFullscreen();
        } catch (err) { /* nada */ }
    });
    $('zoom-g1').addEventListener('click', ampliar);
    $('zoom-cerrar').addEventListener('click', () => { if (S.zoom) ampliar(); });
    iniciarPopover('btn-ayuda', 'panel-ayuda');
    document.querySelectorAll('[data-reenvia]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); $(b.dataset.reenvia).click(); }));
    iniciarEnlaceClase({ ruta: 'presion-fluidos', parametros: parametrosClase, nota: notaClase });
    ayudaTeclado('panel-ayuda', [i18n.t('↑ ↓ ← →: mover la sonda por la piscina (con Mayús, más deprisa)'), i18n.t('M: dejar una marca · G: girar la sonda'), i18n.t('← →: quitar o poner pesas · B: bombear'), i18n.t('V: dar la vuelta al tubo · ← →: bajar o subir de altitud')]);
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || focoEscribe(e)) return;
        if (e.key === 'Escape' && S.zoom && !document.querySelector('.panel-flotante:not([hidden]), .panel-retos:not([hidden])')) { ampliar(); return; }
        if (!e.target.closest || e.target.closest('input, select, textarea, [role="radiogroup"], [role="tablist"]')) return;
        const k = e.key.toLowerCase(), dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0, f = e.shiftKey ? 10 : 1;
        if ((dx || dy) && !e.target.closest('button')) {
            e.preventDefault();
            if (S.modo === 'agua') { if (dy) fijarProfundidad(S.h + dy * 0.1 * f); else moverSonda(S.x + dx * 0.5 * f, S.h); }
            else if (S.modo === 'prensa') fijarPesas(S.kg + (dx || -dy) * f);
            else fijarAltitud(Math.round(S.alt / 50) * 50 + (dx || -dy) * 50 * f);
        }
        else if (k === 'm' && S.modo === 'agua') dejarMarca();
        else if (k === 'g' && S.modo === 'agua') $('btn-girar').click();
        else if (k === 'b' && S.modo === 'prensa') bombear();
        else if (k === 'v' && S.modo === 'aire') { if (!$('btn-vuelta').disabled) darLaVuelta(); }
        else if (k === 'r') reiniciar();
    });
    document.querySelectorAll('.carril[role="radiogroup"], .carril[role="tablist"]').forEach(grupo_ => {
        grupo_.addEventListener('keydown', (e) => {
            const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
            if (!paso) return;
            const bs = [...grupo_.querySelectorAll('.carril-btn')].filter(x => x.offsetParent), i = bs.indexOf(document.activeElement);
            if (i < 0) return;
            e.preventDefault(); const b = bs[(i + paso + bs.length) % bs.length]; b.focus(); b.click();
        });
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { fitCanvas(); colocarSello(); }); document.querySelectorAll('.barra-sup, .barra-sus').forEach(n => ro.observe(n)); }
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) $('check-pantalla').checked = false; setTimeout(() => { fitCanvas(); colocarSello(); }, 100); });
    document.querySelectorAll('.theme-opt').forEach(b => b.addEventListener('click', () => { try { localStorage.setItem('sim-presion-fluidos-tema', b.dataset.theme); } catch (e) { /* nada */ } }));
    const t = temaActual(), clave = { pizarra: 'dark', dia: 'light', marca: 'marca', contraste: 'contrast' }[t];
    document.querySelectorAll('.theme-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === clave));
}

// ═════════ ENLACE PARA CLASE Y DIRECCIÓN CON AJUSTES ═════════
const coma = (v) => String(v).replace('.', ',');
function parametrosClase(p) {
    if (S.modo === 'agua') {
        if (S.liq !== 'agua') p.set('liquido', S.liq);
        if (S.h > 0) p.set('h', coma(S.h));
        if (Math.abs(S.x - X_POZO) > 0.01) p.set('x', coma(+S.x.toFixed(1)));
        if (!S.total) p.set('presion', 'liquido');
        if (!S.flechas) p.set('flechas', '0');
        if (!S.columna) p.set('columna', '0');
    } else if (S.modo === 'prensa') {
        p.set('modo', 'prensa');
        if (S.carga !== 'coche') p.set('carga', S.carga);
        if (S.kg) p.set('pesas', String(S.kg));
        if (S.d2 !== 40) p.set('d', String(S.d2));
        if (!S.flechasP) p.set('flechas', '0');
    } else {
        p.set('modo', 'aire');
        if (S.tubo !== 'mercurio') p.set('tubo', S.tubo);
        if (S.fase !== 'lleno') p.set('vuelta', '1');
        if (S.alt) p.set('altitud', String(S.alt));
        if (S.inc) p.set('inclinar', String(S.inc));
        if (S.ancho) p.set('ancho', '1');
        if (S.vacio) p.set('vacio', '1');
        if (!S.flechasA) p.set('flechas', '0');
    }
}
function notaClase(partes) {
    if (S.modo === 'agua') partes.push(i18n.t('«Bajo el agua» con la sonda a {h} m en {l}', { h: f1(S.h, 1), l: i18n.t(LIQUIDOS[S.liq].nombre) }));
    else if (S.modo === 'prensa') partes.push(i18n.t('«La prensa hidráulica» con {c} y {k} kg de pesas', { c: i18n.t(PRENSA.cargas[S.carga].la), k: S.kg }));
    else partes.push(i18n.t('«El aire pesa» con {l} a {a} m de altitud', { l: i18n.t(TUBOS[S.tubo].nombre), a: miles(S.alt) }));
}
function aplicarUrl() {
    const si = (v) => ['1', 'si', 'sí', 'true'].includes(v), num = (v) => parseFloat(v.replace(',', '.'));
    const q = new URLSearchParams(location.search);
    const yaGirado = () => { if (S.fase === 'lleno') { S.fase = 'listo'; S.col = columnaObjetivo(); S.selloVisto = 'col-' + S.tubo + S.alt; } };
    aplicarParametrosUrl({
        tema:     (v) => { const k = { simulaciencia: 'marca', marca: 'marca', claro: 'light', oscuro: 'dark', contraste: 'contrast' }[v]; const b = k && document.querySelector(`.theme-opt[data-theme="${k}"]`); if (b) b.click(); },
        modo:     (v) => { const k = { agua: 'agua', piscina: 'agua', prensa: 'prensa', pascal: 'prensa', aire: 'aire', torricelli: 'aire' }[v]; if (k) cambiarModo(k); },
        liquido:  (v) => { const k = { agua: 'agua', mar: 'mar', aceite: 'aceite', glicerina: 'glicerina', misterio: 'misterio' }[v]; if (k) fijarLiquido(k); },
        h:        (v) => { const n = num(v); if (isFinite(n)) fijarProfundidad(n, true); },
        x:        (v) => { const n = num(v); if (isFinite(n)) moverSonda(n, S.h, true); },
        presion:  (v) => { S.total = !['liquido', 'líquido', 'solo'].includes(v); },
        columna:  (v) => { S.columna = si(v); },
        flechas:  (v) => { S.flechas = S.flechasP = S.flechasA = si(v); },
        carga:    (v) => fijarCarga(v),
        d:        (v) => { const n = num(v); if (isFinite(n)) fijarD2(n); },
        pesas:    (v) => { const n = num(v); if (isFinite(n)) fijarPesas(n); },
        tubo:     (v) => { if (TUBOS[v]) { S.tubo = v; } },
        vuelta:   (v) => { if (si(v)) yaGirado(); },
        altitud:  (v) => { const n = num(v); if (isFinite(n)) { fijarAltitud(n); yaGirado(); S.col = columnaObjetivo(); } },
        inclinar: (v) => { const n = num(v); if (isFinite(n)) { yaGirado(); S.inc = limita(Math.round(n), 0, 35); S.incV = S.inc; S.col = columnaObjetivo(); } },
        ancho:    (v) => { S.ancho = si(v); },
        vacio:    (v) => { if (si(v) && S.tubo === 'mercurio') { yaGirado(); S.vacio = true; S.inc = 0; } },
        retos:    (v) => { if (si(v)) abrirRetos(); },
    });
    if (q.toString()) actualizarUI();
}

// ═════════ SELLO simulaciencia.es ═════════
function colocarSello() {
    const a = document.querySelector('.sc-sello'), esc = $('escena');
    if (!a || !esc) return;
    const panel = a.offsetParent || esc.parentElement;
    const re = esc.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    const libre = rp.right - re.right, alto = a.offsetHeight || 22, largo = a.offsetWidth || 130;
    if (!esMovil() && libre >= alto + 12) {
        a.classList.add('sc-vertical');
        const cx = re.right - rp.left + Math.min(libre / 2, 8 + alto / 2);
        const cy = re.top - rp.top + re.height * 0.62;
        Object.assign(a.style, { left: (cx - largo / 2) + 'px', top: (cy - alto / 2) + 'px', right: 'auto', bottom: 'auto', transform: 'rotate(-90deg)' });
    } else {
        a.classList.remove('sc-vertical');
        ['left', 'top', 'right', 'bottom', 'transform'].forEach(k => { a.style[k] = ''; });
    }
}

// ── Móvil girado (escena-comun v1.6) ─────────────────────────────
// Lo principal, entero y grande; lo demás, en pestañas (rectángulos en unidades del lienzo de escritorio)
window.LETRA_APAISADO = true;
const MANDOS_LADO = ['mandos-agua', 'mandos-prensa', 'mandos-aire'];   // en el móvil girado, los mandos de debajo de la escena van a la columna izquierda
window.VISTAS_APAISADO = [
    { nombre: 'Experimento', x: 0, y: 0, w: 884, h: 540, mandos: MANDOS_LADO },
    { nombre: 'Explicación', x: 888, y: 0, w: 442, h: 268, mandos: MANDOS_LADO },
    { nombre: 'Gráfica', x: 888, y: 268, w: 442, h: 412, mandos: MANDOS_LADO },
];
