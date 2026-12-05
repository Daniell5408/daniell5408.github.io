# Plan de Carrera · Ingeniería Comercial USM

Aplicación web estática para seguimiento personal del plan 6607 de Ingeniería Comercial, Casa Central Valparaíso.

## Publicar en GitHub Pages

1. En el repositorio `plan-carrera-icom`, selecciona **Add file → Upload files**.
2. Descomprime el ZIP en tu computador y arrastra los archivos `index.html`, `styles.css`, `data.js`, `app.js` y `README.md` a la raíz del repositorio.
3. Escribe un mensaje de commit, por ejemplo `Agregar primera versión de la malla`, y selecciona **Commit changes**.
4. Entra a **Settings → Pages**.
5. En **Build and deployment**, selecciona **Deploy from a branch**.
6. En Branch elige `main` y carpeta `/(root)`, luego presiona **Save**.
7. Espera a que GitHub Pages publique el sitio. La dirección esperada será `https://josermrz.github.io/plan-carrera-icom/`.

## Funciones incluidas

- Malla completa de 10 semestres y 58 asignaturas.
- Total de 261 SCT, con subtotales semestrales del PDF.
- Estados personales: pendiente, en curso y aprobado.
- Cálculo de SCT y porcentaje de avance.
- Ficha por ramo con requisitos, equivalencias y observaciones.
- Identificación de asignaturas disponibles, bloqueadas y con requisitos externos.
- Respaldo e importación del avance en JSON.

## Notas importantes sobre la fuente

- La base se transcribió del PDF del Plan de Estudios entregado por el usuario, generado el 05/12/2026.
- El encabezado del PDF indica 0 SCT para el total del plan, pero los subtotales semestrales suman 261 SCT. La aplicación usa la suma de los subtotales: 261.
- Se conservaron las asignaturas de 0 SCT porque forman parte del plan.
- Algunos prerrequisitos usan códigos que no aparecen entre las 58 asignaturas del plan. Se muestran como requisitos externos y el usuario puede registrar manualmente su cumplimiento tras confirmarlo en SIGA.
- Para ICS399, el PDF presenta `ICS387 ó ICS701 + (Req.1)` y define Req.1 como 143 créditos aprobados. La app lo interpreta provisionalmente como `(ICS387 ó ICS701) y 143 SCT aprobados`; debe confirmarse con Secretaría de Estudios.
- La disponibilidad calculada es orientativa y no reemplaza la validación oficial de SIGA ni de Secretaría de Estudios.
- El avance se guarda en el navegador de este dispositivo. Usa **Exportar respaldo** para conservarlo y **Importar respaldo** para recuperarlo en otro navegador o equipo.

## Tecnologías

HTML, CSS y JavaScript nativo. No requiere instalación, servidor ni plan pagado.
