// RETOS de la escena «Presión en fluidos». Lo común está en js/retos-comun.js (crearRetos).
// Aquí solo van los retos; las condiciones que los cumplen están en js/escena.js. Sin álbum.
const RETOS_ESCENA = crearRetos({
    clave: 'simulaciencia-presion-fluidos-retos',
    retos: [
        { id: 'triple', txt: 'En agua, encuentra la profundidad a la que la presión total es el triple que en la superficie.', pista: 'Cada 10,3 m de agua suman 1 atm.' },
        { id: 'gruta', txt: 'Deja una marca en el pozo y lleva la sonda a la gruta, a la misma profundidad. ¿Marcan lo mismo?', pista: 'La gruta está a 20 m: deja la marca a 20 m.' },
        { id: 'misterio', txt: 'Con el líquido misterio, encuentra a qué profundidad hay 2 atm. ¿Es más o menos denso que el agua?', pista: 'Mira la gráfica: ¿sube más deprisa?' },
        { id: 'furgoneta', txt: 'Sostén la furgoneta con solo 24 kg de pesas.', pista: 'Cambia el diámetro del émbolo grande.' },
        { id: 'sube', txt: 'Sube el coche 10 cm bombeando. ¿Cuántas emboladas hacen falta?', pista: 'Primero tiene que haber pesas suficientes.' },
        { id: 'everest', txt: 'Da la vuelta al tubo y súbelo al Everest. ¿Cuánto mide la columna de mercurio?', pista: 'Usa el botón «Everest».' },
        { id: 'lleno', txt: 'Inclina el tubo hasta que no quede vacío arriba.', pista: 'Con mercurio y al nivel del mar, a partir de unos 33°.' },
    ],
});
