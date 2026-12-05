# Plan de Carrera · Ingeniería Comercial USM — v2.6

## Actualización v1.3

Esta versión incorpora:
- Colores suaves por departamento, con leyenda y filtro.
- Matemática aparece primero en el orden vertical de cada semestre.
- Malla sin barra de desplazamiento horizontal: 10 columnas en pantallas amplias y distribución en filas en pantallas más pequeñas.
- La tarjeta completa marca/desmarca la aprobación; el nombre del ramo queda tachado cuando está aprobado.
- Botón pequeño “i” para abrir los detalles y prerrequisitos del ramo.
- Separación entre prerrequisitos que son asignaturas del plan, códigos auxiliares SIGA (sufijos Y/T) y códigos externos o de planes anteriores.
- Resolución automática de equivalencias declaradas en el propio PDF cuando son inequívocas.
- Los códigos externos no se agregan como ramos; se pueden confirmar manualmente en el detalle cuando no hay una equivalencia oficial inequívoca.
- Orden visual de asignaturas por departamento en cada semestre.
- Nombre completo y sigla de cada ramo interno en los prerrequisitos.
- Leyenda de departamentos debajo de la malla y botón de aprobación más pequeño.

## Cómo actualizar GitHub Pages

1. Descomprime este ZIP.
2. En GitHub, abre el repositorio `plan-carrera-icom`.
3. Selecciona **Add file → Upload files**.
4. Arrastra los cinco archivos: `index.html`, `styles.css`, `data.js`, `app.js` y `README.md`.
5. GitHub indicará que son archivos existentes; confirma la actualización y presiona **Commit changes**.
6. Espera a que GitHub Pages vuelva a publicar. Recarga la página con `Ctrl + F5`.

## Importante sobre los prerrequisitos

Los requisitos se transcriben de la columna del PDF. Si el código coincide con una asignatura del plan, se valida con el estado de esa asignatura. Si coincide con una equivalencia única declarada en el mismo PDF, se vincula a esa asignatura. Los códigos con sufijo Y/T se muestran como condiciones auxiliares SIGA, no como ramos. Otros códigos externos o de planes anteriores se identifican y requieren confirmación en el historial SIGA; no se les inventa una equivalencia.

La disponibilidad calculada es orientativa y no sustituye la validación de SIGA o Secretaría de Estudios. En particular, ICS315 contiene códigos ICS213 y HAH103 que no aparecen en esta malla; ICS399 contiene ICS387 como alternativa externa y exige además 143 SCT aprobados. Confirma esos casos con Secretaría.

El progreso se conserva en el almacenamiento local del navegador. Usa Exportar respaldo para guardarlo antes de cambiar de dispositivo o navegador.


## Ajustes v1.5
- La aprobación se representa con una tacha diagonal burdeos sobre toda la tarjeta, manteniendo el estilo clásico de la referencia.
- Se eliminó el tachado horizontal del texto.
- Las palabras se ajustan por espacios; no se parten arbitrariamente en mitad de una palabra.
- Se amplió el área útil del nombre del ramo y se dio un poco más de altura a las tarjetas.
- Se usa Inter para una tipografía más neutra y legible; Manrope se conserva en títulos.


## Identidad visual ICOM
Se incorporan `favicon.png` y `favicon.ico` con el identificador ICOM en azul marino y blanco. El título de la pestaña se actualiza a «Malla ICOM USM».


## Identidad visual v1.7
El favicon ahora representa la fachada de la Casa Central USM de Valparaíso, con su torre central y reloj, en ilustración lineal institucional azul marino, marfil y dorado.


## Actualización v1.8
- El favicon utiliza el logotipo oficial de la USM alojado en el sitio institucional.
- El encabezado de cada semestre ahora es interactivo: un clic marca como aprobados todos sus ramos; si ya están todos aprobados, otro clic quita las marcas.
- El encabezado muestra el contador de ramos aprobados del semestre.
- La aprobación masiva respeta los filtros visuales: actúa sobre todos los ramos del semestre, incluso si alguno está oculto por una búsqueda o filtro.


## Identidad visual v1.9
La marca se simplifica a las letras «ICOM» en azul marino y blanco, sin escudo, edificio ni símbolos adicionales. Se incluyen favicon.svg, favicon.png y favicon.ico; el encabezado también muestra únicamente «ICOM».


## Ajuste v2.0
El encabezado interactivo de cada columna muestra únicamente «N° semestre». Al pulsarlo, aprueba todos los ramos de ese semestre; si todos ya están aprobados, un segundo clic quita las marcas. Se eliminaron SCT, cantidad de ramos y contador de aprobaciones del encabezado.


## Ajuste de encabezados v2.0
Los botones de semestre muestran únicamente el número de semestre y la línea «SCT · cantidad de ramos». Se quitó el texto de progreso (por ejemplo, «4/7 aprobados» o «Quitar marcas»); la acción de aprobar o desmarcar el semestre sigue funcionando al hacer clic.


## Ajuste móvil v2.1
En pantallas de hasta 820 px, la malla mantiene los diez semestres en una sola fila horizontal, igual que en escritorio. Se navega con desplazamiento lateral táctil y barra horizontal visible; se elimina el apilado vertical de semestres. En celulares estrechos las columnas usan 188 px para mantener legibilidad. La vista de escritorio no cambia.


## Modo oscuro v2.2
Se incorpora un interruptor luna/sol en la barra superior. La preferencia se guarda por separado del avance académico en localStorage, se conserva al recargar y actualiza el color de la barra del navegador móvil. La paleta usa carbón/azul noche con texto claro, superficies diferenciadas y conserva los colores de los departamentos.


## Ajustes móviles y limpieza v2.3
- Se eliminaron los filtros de búsqueda/departamento/estado para simplificar la interfaz.
- La barra superior móvil se reorganiza en dos filas: marca y acciones arriba, pestañas completas abajo.
- El botón de modo oscuro deja de superponerse y sigue funcionando en móvil.
- Se mejoraron los íconos de las tarjetas resumen y su nitidez visual.
- Se mantiene la malla horizontal en celular, con desplazamiento lateral.


## Limpieza de mensajes v2.4
Se elimina el texto explicativo bajo el título de cada vista. El aviso «Desliza horizontalmente para ver los semestres» queda oculto en PC y solo aparece en pantallas angostas con interacción táctil.


## Ajuste de avisos v2.5
Se elimina de la leyenda el mensaje «✓ en el círculo = marcar como aprobado» en PC y celular. El aviso de desplazamiento horizontal permanece únicamente en dispositivos táctiles con pantalla angosta; en PC queda oculto.


## Ajustes v2.6
- El aviso de desplazamiento horizontal se muestra únicamente en teléfonos táctiles estrechos (hasta 700 px, sin hover y con puntero coarse); queda forzado a ocultarse en PC, incluso si se reduce el ancho de la ventana.
- Se eliminan los botones de importar/exportar respaldos y sus funciones.
- Se reinicia el avance anterior usando una nueva clave local. Cada persona debe marcar nuevamente sus ramos; desde entonces, el progreso se guarda automáticamente en el navegador de ese dispositivo.
