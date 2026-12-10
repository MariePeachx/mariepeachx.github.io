/* Lo que deja la academia (campus Ayala) y los datos de la convocatoria.
   NOVEDADES se actualiza con los avisos del campus que llegan al correo
   ("Nuevo aviso de material" y foro del curso 421). La más nueva arriba. */

const CAMPUS = "https://campus2.academiajesusayala.com/course/view.php?id=827";

// [fecha prevista, materia, test, dónde está en el campus, nota de la hoja, hecho en la hoja]
const TESTS_ACADEMIA = [
  ["2026-12-01", "Informática (Kike)", "Test 1 Informática básica", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 1 - Informática básica 1", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test informática básica 2, 3 y 4", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 10 Informática básica (binario)", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 14 Informática básica", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 1 Excel", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 1 Excel básico", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 2 Excel", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test Excel movimiento y selección", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test Excel 3, 4 y 5", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 6, 7 y 8 Excel", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test Formato celdas 1, 2 y 3", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test Excel 9 y 10", "Materiales › Enrique García", "Atrasado desde el 1/12"],
  ["2026-12-01", "Informática (Kike)", "Test 1 y 2 funciones lógicas", "Materiales › Enrique García", "El más reciente; trae soluciones"],
  ["2026-12-02", "Psicotécnicos", "Abreviaturas y siglas", "Materiales › Diciembre › Clase del 2 de diciembre", "", true],
  ["2026-12-04", "Psicotécnicos", "Simulacro 2 de psicotécnicos", "Materiales › Diciembre › Clase del 2 de diciembre", "Con soluciones"],
  ["2026-12-04", "Bloque I · Tema 3", "1º Test Tema 3 Las Cámaras (PDF)", "Materiales › Noviembre", ""],
  ["2026-12-05", "Bloque I · Tema 2", "Test online Tema 2 Corona", "Test Online › Noviembre", ""],
  ["2026-12-05", "Bloque I · Tema 2", "Test online Tema 2 Reforma", "Test Online › Noviembre", ""],
  ["2026-12-05", "Psicotécnicos", "Ortografía ejercicio 52", "Materiales › Diciembre › Clase del 2 de diciembre", "Con soluciones"],
  ["2026-12-07", "Bloque I · Tema 1", "Test online Antecedentes y elaboración de la Constitución", "Test Online › Octubre", ""],
  ["2026-12-07", "Bloque I · Tema 1", "Test online 2 Derechos y deberes fundamentales (arts. 10-20)", "Test Online › Octubre", ""],
  ["2026-12-08", "Bloque I · Tema 1", "Test online 3 Derechos y deberes de los ciudadanos / principios rectores", "Test Online › Octubre", ""],
  ["2026-12-08", "Bloque I · Tema 1", "Test online 4 Garantías y suspensión de derechos", "Test Online › Octubre", ""],
  ["2026-12-08", "Psicotécnicos", "Aptitud administrativa 4", "Materiales › Diciembre › Clase del 2 de diciembre", "Con soluciones"],
  ["2026-12-11", "Bloque I · Tema 3", "2º Test Tema 3 (PDF)", "Materiales › Noviembre", ""],
  ["2026-12-11", "Psicotécnicos", "Sinónimos (ficha 3)", "Materiales › Diciembre › Clase del 2 de diciembre", "Con soluciones"],
  ["2026-12-12", "Bloque I · Tema 1", "1º Test Tema 1 (PDF)", "Materiales › Tema 1", "Corrector en la misma sección"],
  ["2026-12-12", "Bloque I · Tema 1", "2º Test Tema 1 (PDF)", "Materiales › Tema 1", "Corrector en la misma sección"],
  ["2026-12-14", "Bloque I · Tema 1", "3º Test Tema 1 (PDF)", "Materiales › Tema 1", "Corrector en la misma sección"],
  ["2026-12-14", "Bloque I · Tema 1", "4º Test Tema 1 (PDF)", "Materiales › Tema 1", "Corrector en la misma sección"],
  ["2026-12-15", "Bloque I · Tema 2", "Repetir test online Tema 2 Tribunal Constitucional", "Test Online › Noviembre", "Ya lo hiciste (5,11/10): repítelo para subir nota"],
  ["2026-12-18", "Bloque I · Tema 2", "1º Test Tema 2 TC (PDF) + esquemas de procedimientos ante el TC", "Materiales › Noviembre", ""],
];

// Avisos del campus que han llegado al correo. id único: no lo cambies.
// tipo: material | convocatoria | noticia
const NOVEDADES = [
  { id: "n-2026-11-27-cambios", fecha: "2026-11-27", tipo: "convocatoria", titulo: "Oposiciones del Estado 2026: cambios en exámenes y temarios respecto a 2025", donde: "Foro › Convocatorias", url: "https://academiajesusayala.com/cambios-oposiciones-estado-2026-examenes-temarios/" },
  { id: "n-2026-11-26-convocatoria", fecha: "2026-11-26", tipo: "convocatoria", titulo: "Convocadas 14.373 plazas en la AGE (1.450 de Auxiliar, turno libre)", donde: "Foro › Convocatorias", url: "https://academiajesusayala.com/convocatoria-oposiciones-administracion-general-estado-2026-14373-plazas/" },
  { id: "n-2026-11-25-tc", fecha: "2026-11-25", tipo: "material", titulo: "Tests nuevos: Tema 2 Tribunal Constitucional, Tema 2 Corona y Tema 2 Reforma", donde: "Test Online › Noviembre", url: "https://campus2.academiajesusayala.com/mod/quiz/view.php?id=267680", tests: ["Repetir test online Tema 2 Tribunal Constitucional", "Test online Tema 2 Corona", "Test online Tema 2 Reforma"] },
  { id: "n-2026-11-25-permisos", fecha: "2026-11-25", tipo: "noticia", titulo: "El BOE amplía permisos de funcionarios: 10 días por fallecimiento y 20 semanas por nacimiento (entra en Tema 14)", donde: "Foro del curso" },
  { id: "n-2026-11-14-inhabiles", fecha: "2026-11-14", tipo: "noticia", titulo: "Calendario de días inhábiles 2027 (útil para el Tema 11: plazos)", donde: "Foro del curso" },
];

const CONVOCATORIA = {
  cuerpo: "Cuerpo General Auxiliar de la Administración del Estado (C2)",
  boe: "Resolución de 24 de noviembre de 2026 · BOE núm. 294, de 26 de noviembre de 2026",
  boeUrl: "https://www.boe.es/boe/dias/2026/11/26/pdfs/BOE-A-2026-24839.pdf",
  plazas: [["Turno libre", "1.450"], ["  de ellas, discapacidad", "141"], ["Promoción interna", "475"], ["Total del cuerpo", "1.925"]],
  plazo: "Del 27 de noviembre al 28 de diciembre de 2026 (20 días hábiles; el último día lo he calculado yo, confírmalo en el BOE)",
  examen: [
    ["Formato", "Ejercicio único de 110 minutos, tipo test con 3 respuestas y una correcta"],
    ["1ª parte", "60 preguntas: 30 del Bloque I + 30 psicotécnicas. De 0 a 50 puntos; necesitas 25"],
    ["2ª parte", "50 preguntas del Bloque II (Windows 10 y Microsoft 365 de escritorio). De 0 a 50; necesitas 25"],
    ["Penalización", "Cada fallo resta 1/3 de un acierto. En blanco no resta"],
    ["Desempate", "Primero la nota de la 2ª parte"],
    ["Fecha", "Sin fijar. En tu plan está estimada para el 22 de mayo de 2027"],
  ],
  pasos: [
    { id: "p-inscripcion", texto: "Inscripción en IPS hecha (justificante del 1/12)", hecho: true },
    { id: "p-tasa", texto: "Tasa de 11,66 € pagada el 3/12 tras quitar la casilla de desempleo", hecho: true },
    { id: "p-provisional", texto: "Cuando salga la lista provisional de admitidos: comprobar que sales y que tus datos están bien (hay 10 días hábiles para subsanar)" },
    { id: "p-definitiva", texto: "Lista definitiva de admitidos" },
    { id: "p-fecha", texto: "Fecha, hora y sede del examen: cambiar la fecha en la app cuando salga" },
    { id: "p-dni", texto: "Día del examen: DNI original y bolígrafo azul o negro" },
  ],
  enlaces: [
    ["Campus Ayala (curso 421)", CAMPUS],
    ["IPS: tu inscripción", "https://ips.redsara.es/IPSC/secure/buscarConvocatorias"],
    ["INAP: procesos selectivos", "https://www.inap.es/es/seleccion/procesos-selectivos-de-cuerposescalas-generales"],
  ],
};
