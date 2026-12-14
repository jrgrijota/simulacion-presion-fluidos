// ═══════════════════════════════════════════════════════════════════
//  FÍSICA Y DATOS DE «PRESIÓN EN FLUIDOS»
//  Todos los datos del mundo real están aquí, con su fuente.
// ═══════════════════════════════════════════════════════════════════
const DATOS = {
    g: 9.8,                 // m/s², el valor que se usa en clase
    atm: 101325,            // Pa: 1 atmósfera (definición)
    mmHg: 133.322,          // Pa por milímetro de mercurio
};

// Líquidos de la piscina (densidad en kg/m³, a unos 20 °C)
const LIQUIDOS = {
    agua:      { nombre: 'agua',            de: 'de agua',        rho: 1000, col: '#3fa9ee', g: ['#3fa9ee', '#1f7fd0', '#0a3468'], mol: '#6fb7f2' },
    mar:       { nombre: 'agua de mar',     de: 'de agua de mar', rho: 1025, col: '#2aa6a0', g: ['#3dbcb4', '#1c8c94', '#083f52'], mol: '#6fd6cf' },
    aceite:    { nombre: 'aceite',          de: 'de aceite',      rho: 920,  col: '#e6c14a', g: ['#f2cf5e', '#d29a22', '#6e4a08'], mol: '#f2d46e' },
    glicerina: { nombre: 'glicerina',       de: 'de glicerina',   rho: 1260, col: '#d9d2c0', g: ['#e6e0d0', '#b3a98c', '#4f4a3a'], mol: '#e6e0d0' },
    misterio:  { nombre: 'líquido misterio', de: 'del líquido misterio', rho: 1600, col: '#9b7be0', g: ['#b79cf0', '#7a56c8', '#2e1a66'], mol: '#c3adf5', oculto: true },
};
const ORDEN_LIQ = ['agua', 'mar', 'aceite', 'glicerina', 'misterio'];

// Presión a una profundidad h (m) en un líquido, en Pa. conAire: suma la atmósfera de encima.
const pLiquido = (rho, h) => rho * DATOS.g * h;
const pTotal = (rho, h, conAire) => (conAire ? DATOS.atm : 0) + pLiquido(rho, h);
const enAtm = (p) => p / DATOS.atm;
const enKPa = (p) => p / 1000;
// Profundidad a la que el líquido suma 1 atm
const metrosPorAtm = (rho) => DATOS.atm / (rho * DATOS.g);

// ── La piscina de buceo, en metros (x: 0 = borde izquierdo de la parte ancha) ──
// Parte ancha de 6 m de fondo, repisa a 14 m, pozo hasta 40 m (como las piscinas de buceo
// más profundas del mundo: Deep Dive Dubai, 60 m; Y-40 en Italia, 42 m) y una gruta lateral a 20 m.
const PISCINA = {
    tramos: [                       // [x0, x1, h0, h1] en m: rectángulos de agua
        [0, 55.2, 0, 6],            // parte ancha
        [25.7, 55.2, 6, 14],        // repisa
        [36.2, 47.6, 14, 40],       // pozo
        [47.6, 60.4, 18.2, 21.8],   // gruta lateral a 20 m
    ],
    gruta: 3,
};
function dentroPiscina(x, h, margen = 0) {
    return PISCINA.tramos.some(([x0, x1, h0, h1]) => x >= x0 + margen && x <= x1 - margen && h >= h0 - 1e-9 && h <= h1 - margen + 1e-9);
}
const enGruta = (x, h) => { const [x0, x1, h0, h1] = PISCINA.tramos[PISCINA.gruta]; return x > x0 && x <= x1 && h >= h0 && h <= h1; };

// ── La prensa hidráulica ──
const PRENSA = {
    d1: 8,                           // cm, diámetro del émbolo pequeño
    carrera: 25,                     // cm que baja el émbolo pequeño en cada embolada
    subeMax: 100,                    // cm: tope del elevador
    cargas: {
        moto:      { nombre: 'moto',      la: 'la moto',      m: 300 },
        coche:     { nombre: 'coche',     la: 'el coche',     m: 1200 },
        furgoneta: { nombre: 'furgoneta', la: 'la furgoneta', m: 2400 },
    },
};
const areaCm2 = (d) => Math.PI * d * d / 4;                       // cm²
const razonAreas = (d2) => (d2 / PRENSA.d1) ** 2;
const pAnadida = (kg) => kg * DATOS.g / (areaCm2(PRENSA.d1) * 1e-4);   // Pa que añaden las pesas
const pesasJustas = (carga, d2) => PRENSA.cargas[carga].m / razonAreas(d2);

// ── La atmósfera ──
// «Atmósfera media»: atmósfera estándar internacional (ISA) hasta 11 km.
const mmAtmMedia = (m) => 760 * Math.pow(1 - 0.0225577 * m / 1000, 5.25588);
// Lugares. Madrid y el Teide, según la atmósfera media. En la cima del Everest se midieron
// 253 mmHg (West y otros, expedición médica de 1981): más que en la atmósfera media, porque
// en su latitud el aire es más cálido. Es el mismo dato que usa la escena de Cambios de estado.
const LUGARES = [
    { id: 'mar',     nombre: 'Nivel del mar', corto: 'Mar',     m: 0,    mm: 760 },
    { id: 'madrid',  nombre: 'Madrid',        corto: 'Madrid',  m: 667,  mm: 702 },
    { id: 'teide',   nombre: 'Teide',         corto: 'Teide',   m: 3715, mm: 480 },
    { id: 'everest', nombre: 'Everest',       corto: 'Everest', m: 8849, mm: 253, medido: true },
];
const lugarEn = (m) => LUGARES.find(l => Math.abs(l.m - m) < 0.5);
const mmAire = (m) => { const l = lugarEn(m); return l ? l.mm : mmAtmMedia(m); };

// Líquidos del tubo de Torricelli. largo: longitud del tubo (mm) que se usa con cada uno.
const TUBOS = {
    mercurio: { nombre: 'mercurio', de: 'de mercurio', rho: 13595, largo: 900,   metros: false },
    agua:     { nombre: 'agua',     de: 'de agua',     rho: 1000,  largo: 12000, metros: true },
    aceite:   { nombre: 'aceite',   de: 'de aceite',   rho: 920,   largo: 12000, metros: true },
};
// Altura de la columna (mm) que sostiene una presión del aire dada en mmHg
const columnaMm = (liq, mm) => mm * DATOS.mmHg / (TUBOS[liq].rho * 9.80665) * 1000;
