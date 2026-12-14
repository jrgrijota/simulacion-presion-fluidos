# Presión en fluidos

Escena interactiva de [SimulaCiencia](https://simulaciencia.es) para 4.º de ESO (bloque «La interacción»: presión hidrostática y atmosférica, principio de Pascal y física de la atmósfera). Todo se ve en corte lateral y con una idea común: en un fluido en reposo la presión solo depende de la profundidad y empuja igual en todas las direcciones.

- **Bajo el agua**: una sonda colgada de un puente recorre una piscina de buceo dibujada a escala (parte ancha de 6 m, repisa a 14 m, pozo de 40 m y una gruta lateral a 20 m). Lectura en atm y kPa, flechas de presión iguales en todas direcciones, columna equivalente, marcas para comparar a igual profundidad, sonda giratoria, «Presión total · Solo la del líquido», cinco líquidos (uno, misterio) y gráfica presión-profundidad.
- **La prensa hidráulica**: un elevador de taller en corte. Pesas en el émbolo pequeño (Ø 8 cm), émbolo grande de 16 a 80 cm, moto, coche o furgoneta, manómetro con la presión añadida, «Bombear» por emboladas con contador y el recuadro «lo que ganas en fuerza lo pierdes en recorrido».
- **El aire pesa**: el experimento de Torricelli. El tubo empieza lleno; al darle la vuelta, la columna baja hasta 760 mm. Altitud (mar, Madrid, Teide, Everest), inclinar el tubo, tubo ancho y «Sacar el aire» con una campana de vacío. Con agua o aceite el plano se aleja: hace falta un tubo de 12 m.

Los datos del mundo real están en un solo sitio, `js/fisica.js`, con su fuente: g = 9,8 m/s², 1 atm = 101 325 Pa, densidades a 20 °C, atmósfera estándar internacional para la curva «atmósfera media» y 253 mmHg medidos en la cima del Everest (expedición médica de 1981).

Parámetros de la dirección: `modo=agua|prensa|aire`; en agua `liquido=agua|mar|aceite|glicerina|misterio`, `h=0…39`, `x=…`, `presion=liquido`, `flechas=0`, `columna=0`; en la prensa `carga=moto|coche|furgoneta`, `pesas=0…120`, `d=16…80`; en el aire `tubo=mercurio|agua|aceite`, `vuelta=1`, `altitud=0…8849`, `inclinar=0…35`, `ancho=1`, `vacio=1`; y `retos=1`, `tema=…`.

Usa la plantilla común de escenas de SimulaCiencia (`escena-comun`, `arranque-comun`, `dibujo-comun`, `retos-comun` y `sello.js`, sin modificar).

Licencias: código MIT ([LICENSE](LICENSE)); contenido CC BY-SA 4.0 ([LICENSE-CONTENT.md](LICENSE-CONTENT.md)).
