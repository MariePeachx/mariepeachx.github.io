# App de estudio · Auxiliar Administrativo del Estado

App web instalable (PWA, sin compilar) en `mariepeachx.github.io/estudio/`. Es la versión para el móvil de la app "Opo · Estudio" de claude.ai. La web es pública: no pongas correos, nombres completos ni datos personales.

- `index.html`: toda la app (Hoy, Semana, Tests, Repasos, Progreso). Lo que marca la usuaria se guarda en su móvil (localStorage, clave `opo-estudio-v2`; su correo en `opo-correo`). "Cerrar el día" abre su app de correo con el asunto `[OPO-REGISTRO] AAAA-MM-DD` y el registro; la tarea de las 21:25 lo lee y lo pasa a la hoja.
- `data/hoja.json`: copia del plan, los tests y los repasos de la hoja de seguimiento (Claude Sheet https://claude.ai/artifact/BFyh7Z5cWMoaDBNPBs3eJi). Para actualizarla, lee la hoja ("Plan diario" desde el 08/12/2026, "Tests academia", "Temas y repasos") y regenera el JSON con los mismos campos; pon la hora en `generado` (AAAA-MM-DDTHH:MM, hora de Madrid).
- Al cambiar archivos, sube la versión de `CACHE` en `sw.js` (opo-v2 → opo-v3…).
- `antigua/`: la primera versión (con temario y preguntas), que se sigue pudiendo abrir.
- Commit en `main` y push.
