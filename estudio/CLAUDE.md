# App de estudio · Auxiliar Administrativo del Estado

App web (PWA, sin compilar) en `mariepeachx.github.io/estudio/`. Lo que marca la usuaria se guarda en su móvil (localStorage, clave `estudio-age-v1`); los archivos de `data/` son el contenido.

- `data/plan.js`: plan diario. Diciembre de 2026 va día a día en `PLAN_FIJO`; desde enero se genera con el patrón de la hoja "Plan Auxiliar Administrativo del Estado" (Claude Sheet https://claude.ai/artifact/BFyh7Z5cWMoaDBNPBs3eJi). Para meter el calendario de un mes de la academia, añade sus días a `PLAN_FIJO` con el mismo formato. `EXAMEN` es la fecha estimada.
- `data/academia.js`: `TESTS_ACADEMIA` (lo de Materiales y Test Online del campus), `NOVEDADES` (avisos del campus) y `CONVOCATORIA`.
- `data/temario.js`: los 28 temas oficiales con resumen y preguntas de 3 opciones `[enunciado, [a,b,c], correcta, explicación]`.

## Actualizar las novedades de la academia

1. En Gmail busca `from:noreply@academiajesusayala.com newer_than:3d` (asuntos "Nuevo aviso de material: …" y "421_auxiliar _estado: …").
2. Por cada aviso que no esté ya en `NOVEDADES` (mira los `id`), añade arriba una entrada `{ id: "n-AAAA-MM-DD-palabra", fecha, tipo: "material" | "convocatoria" | "noticia", titulo, donde, url }`. Nunca cambies un `id` que ya exista: es lo que marca "visto" en el móvil.
3. Si es material nuevo con tests, añade cada test a `TESTS_ACADEMIA` con la fecha en que toque hacerlo según el plan (el siguiente día de estudio sin clase), su sitio en el campus y nota vacía.
4. Sube la versión de `CACHE` en `sw.js` (estudio-v1 → v2…) para que el móvil coja los datos nuevos.
5. Commit en `main` y push. No incluyas correos, nombres completos ni datos personales: la web es pública.
