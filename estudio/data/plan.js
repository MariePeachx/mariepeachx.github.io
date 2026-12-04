/* Plan diario · Auxiliar Administrativo del Estado (Academia Jesús Ayala, COD 421)
   Sale de la hoja "Plan Auxiliar Administrativo del Estado" (pestaña Plan diario).
   Diciembre va día a día; desde enero se genera con el mismo patrón que la hoja.
   Para meter el calendario de la academia de un mes, añade sus días a PLAN_FIJO
   (ganan al patrón). */

const EXAMEN = "2027-05-22"; // fecha estimada: cámbiala cuando salga

const TEMA_DIC = "Bloque I con Belinda (en nov: Tema 2 TC y Tema 3 Cortes) · Informática con Kike (Temas 5-9 y Excel)";

// [fecha, mañana, tarde, entrenamiento, horas, tema(opcional)]
const PLAN_FIJO = [
  ["2026-12-02", "CLASE: Psicotécnicos (Silvia) 9:30-11 + Bloque I (Belinda) 11-14", "1,5 h: pasar a limpio lo de Belinda", "Material psico del 2/12: abreviaturas y siglas", 6],
  ["2026-12-03", "CLASE: Informática (Kike) 10-14", "1,5 h: repasar la clase", "30 min: tests de informática que te quedaran del 1/12", 6],
  ["2026-12-04", "4 h: Tema 3 Cortes Generales (PDF de órganos + tu temario)", "1 h: Test 1 del Tema 3 (las Cámaras), PDF", "1 h: Simulacro 2 de psicotécnicos (carpeta del 2/12)", 6],
  ["2026-12-05", "3 h: repaso de la semana + esquemas", "2 h: tests online del Tema 2 (Corona y Reforma)", "1 h: ortografía, ejercicio 52", 6],
  ["2026-12-06", "Descanso", "—", "—", 0],
  ["2026-12-07", "PUENTE (no hay clase): 4 h para ponerte al día con el Tema 1 Constitución", "1 h: tests online de antecedentes y Test 2 de derechos (arts. 10-20)", "1 h: tests de informática atrasados que te queden", 6, "Recuperar octubre: Tema 1 Constitución"],
  ["2026-12-08", "PUENTE (no hay clase): 4 h de Tema 1 Constitución (Título I, garantías)", "1 h: tests online 3 y 4 de la Constitución", "1 h: psicotécnicos (Aptitud administrativa 4)", 6, "Recuperar octubre: Tema 1 Constitución"],
  ["2026-12-09", "CLASE: Psicotécnicos (Rocío) 9:30-11 + Bloque I (Belinda) 11-14", "1,5 h: pasar a limpio lo de Belinda", "30 min: material psico de la clase", 6],
  ["2026-12-10", "CLASE: Informática (Kike) 10-14", "1,5 h: repasar la clase", "30 min: tests nuevos que haya subido Kike", 6],
  ["2026-12-11", "4 h: Tema 3 Cortes + lo que dio Belinda el miércoles", "1 h: 2º test del Tema 3 (PDF)", "1 h: sinónimos (ficha 3)", 6],
  ["2026-12-12", "3 h: repaso de la semana", "2 h: 1º y 2º test PDF del Tema 1 (con su corrector)", "1 h: psicotécnicos", 6],
  ["2026-12-13", "Descanso", "—", "—", 0],
  ["2026-12-14", "4 h: estudio de lo que esté dando Belinda", "1 h: 3º y 4º test PDF del Tema 1 (con su corrector)", "1 h: tests nuevos de Kike (Excel/Informática)", 6],
  ["2026-12-15", "4 h: estudio de lo que esté dando Belinda", "1 h: online: repetir el test de TC (sacaste 5,11) para subir nota", "1 h: psicotécnicos de la última clase", 6],
  ["2026-12-16", "CLASE: Psicotécnicos (Silvia) 9:30-11 + Bloque I (Belinda) 11-14", "1,5 h: pasar a limpio lo de Belinda", "30 min: material psico", 6],
  ["2026-12-17", "CLASE: Informática (Kike) 10-14", "1,5 h de repaso; TUTORÍA con Belinda de 19 a 20 h (lleva tus dudas)", "30 min: tests nuevos de Kike", 6],
  ["2026-12-18", "4 h: estudio de Bloque I", "1 h: Test 1 del Tema 2 TC (PDF) + esquemas de procedimientos", "1 h: psicotécnicos", 6],
  ["2026-12-19", "3 h: repaso de los Temas 1 a 3", "2 h: test mixto de 50 preguntas de los Temas 1 a 3 (de los PDF)", "1 h: psicotécnicos", 6],
  ["2026-12-20", "Descanso", "—", "—", 0],
  ["2026-12-21", "4 h: estudio de Bloque I", "1 h: tests nuevos de Kike; TUTORÍA con Kike de 17 a 18 h", "1 h: psicotécnicos", 6],
  ["2026-12-22", "CLASE: Informática (Kike) 10-14, cambiada del jueves 24", "1,5 h de repaso; TUTORÍA de psicotécnicos con Silvia y Rocío de 17 a 18 h", "30 min: psicotécnicos", 6],
  ["2026-12-23", "CLASE: Psicotécnicos (Rocío) 9:30-11 + Bloque I (Belinda) 11-14", "1,5 h: pasar a limpio lo de Belinda", "30 min: material psico", 6],
  ["2026-12-24", "NOCHEBUENA (no hay clase): 3 h de repaso suave", "Repasar los fallos de los tests de Excel", "—", 3],
  ["2026-12-25", "NAVIDAD: descanso", "—", "—", 0],
  ["2026-12-26", "3 h: repaso de la semana", "2 h: repetir los tests de informática en los que fallaste más", "1 h: psicotécnicos", 6],
  ["2026-12-27", "Descanso", "—", "—", 0],
  ["2026-12-28", "4 h: estudio de Bloque I · ÚLTIMO DÍA APROX. DEL PLAZO DE SOLICITUDES (tú ya estás inscrita)", "1 h: test del tema de Belinda", "1 h: psicotécnicos", 6],
  ["2026-12-29", "CLASE: Informática (Kike) 10-14, cambiada del jueves 31", "1,5 h: repasar la clase", "30 min: psicotécnicos", 6],
  ["2026-12-30", "CLASE: Psicotécnicos (Silvia) 9:30-11 + Belinda (GRABADA: ver la grabación)", "1,5 h: ver la grabación de Belinda y pasarla a limpio", "30 min: material psico", 6],
  ["2026-12-31", "NOCHEVIEJA (no hay clase): 3 h de repaso", "Repasar los fallos del mes", "—", 3],
];

const FESTIVOS = ["2027-01-01", "2027-01-06", "2027-03-25", "2027-03-26"];
const PSICO = ["series numéricas", "series alfanuméricas", "razonamiento verbal", "cálculo y problemas", "ortografía", "tablas y gráficos"];
const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function fase(f) {
  if (f >= EXAMEN) return "EXAMEN";
  if (f >= "2027-05-03") return "Recta final";
  if (f >= "2027-03-22") return "2ª vuelta + simulacros";
  return "1ª vuelta (ritmo academia)";
}

function isoDe(d) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function construirPlan() {
  const fijos = {};
  for (const r of PLAN_FIJO) fijos[r[0]] = r;
  const dias = [];
  const d = new Date(2026, 11, 2);
  let rot = 0;
  while (true) {
    const f = isoDe(d);
    const dow = d.getDay();
    let dia;
    if (fijos[f]) {
      const r = fijos[f];
      dia = { fecha: f, manana: r[1], tarde: r[2], entreno: r[3], horas: r[4], tema: r[5] || (f < "2027-01-01" ? TEMA_DIC : "Según el calendario de la academia de ese mes") };
    } else if (f === EXAMEN) {
      dia = { fecha: f, manana: "EXAMEN", tarde: "—", entreno: "—", horas: 0, tema: "EXAMEN (fecha estimada, cambiar cuando salga)" };
    } else {
      const p = PSICO[rot % PSICO.length];
      const tema = "Según el calendario de la academia de ese mes";
      const final = f >= "2027-03-22";
      if (FESTIVOS.includes(f)) {
        dia = { manana: "Festivo: 3 h repaso suave", tarde: "—", entreno: "Psicotécnicos 30 min (" + p + ")", horas: 3 };
        rot++;
      } else if (dow === 0) {
        dia = { manana: "Descanso o repaso ligero (esquemas/tarjetas)", tarde: "—", entreno: "—", horas: 0 };
      } else if (dow === 3) {
        dia = { manana: "CLASE academia 9:30–14:00", tarde: "1,5 h: pasar a limpio y esquema de lo visto en clase", entreno: "Psicotécnicos 30 min (" + p + ")", horas: 6 };
        rot++;
      } else if (dow === 4) {
        dia = { manana: "CLASE academia 10:00–14:00", tarde: "2 h: repaso de la clase + test del tema (30 preg)", entreno: "Psicotécnicos 30 min (" + p + ")", horas: 6 };
        rot++;
      } else if (dow === 6) {
        dia = final
          ? { manana: "2 h: repaso de fallos", tarde: "SIMULACRO completo 110 preg / 110 min + corrección", entreno: "1 h: psicotécnicos (" + p + ")", horas: 6 }
          : { manana: "3 h: repaso de toda la semana + esquemas", tarde: "2 h: test semanal 50 preg + corrección", entreno: "1 h: psicotécnicos (" + p + ")", horas: 6 };
        rot++;
      } else {
        dia = { manana: "4 h: estudio del tema de la semana (material academia)", tarde: "1 h: test del tema + corregir fallos", entreno: "1 h: psicotécnicos (" + p + ")" + (dow === 2 ? " + práctica ofimática" : ""), horas: 6 };
        rot++;
      }
      dia.fecha = f;
      dia.tema = tema;
    }
    dia.dia = DIAS[dow];
    dia.fase = fase(f);
    dias.push(dia);
    if (f >= EXAMEN) break;
    d.setDate(d.getDate() + 1);
  }
  return dias;
}

const PLAN = construirPlan();
