# Despensa del hogar

Aplicación web para gestionar rápidamente la lista de la compra, la despensa y un calendario de compras. Está construida con Google Apps Script, Google Sheets, HTML, CSS y JavaScript, sin frameworks ni bibliotecas externas.

## Funcionalidades

- **Acceso con Google:** la aplicación muestra la pantalla de inicio de sesión hasta que el usuario entra con su cuenta de Google. Google gestiona la autenticación y la contraseña; la aplicación no solicita ni almacena contraseñas propias.
- **Datos personales por usuario:** al entrar por primera vez, se crea una copia personal de la hoja de datos en el Drive del usuario. La lista de la compra y la despensa se guardan en esa hoja. El municipio y las marcas del calendario se guardan localmente asociados a la cuenta.
- **Lista de la compra:** añadir productos con cantidad y categoría, ordenarlos por nombre, cantidad o categoría, registrar las unidades compradas y eliminar productos. Al registrar una compra, las unidades pasan a la despensa y las cantidades pendientes permanecen en la lista.
- **Despensa:** consultar el inventario y restar una unidad cuando se consume. Al llegar a cero, el producto queda identificado como pendiente de volver a comprar.
- **Calendario:** marcar cada día como disponible, no disponible o sin planificar. Se muestran festivos nacionales y, si se elige un municipio, los festivos locales disponibles para esa zona.
- **Búsqueda de municipios:** buscar municipios españoles y seleccionar uno para consultar los festivos de la zona.
- **Personalización visual:** elegir entre las paletas azul, morado, rojo, naranja y turquesa; usar el estilo Flat o Aero Glass y cambiar entre tema claro y oscuro cuando el estilo lo permite.
- **Fondos:** elegir fondos prediseñados o cargar una imagen del dispositivo. La imagen se comprime y se guarda en el navegador asociada a la cuenta, por lo que no se sincroniza con otros dispositivos.
- **Idioma:** cambiar la interfaz entre español e inglés.
- **Cierre de sesión:** salir de la aplicación y volver a la pantalla de acceso. Esto no cierra la sesión de Google del navegador.
- **Diseño adaptable:** la interfaz se reorganiza para funcionar en pantallas pequeñas y grandes.

La aplicación no ofrece precios estimados ni calcula el coste de la lista.

## Hoja de cálculo

La hoja debe contener una pestaña llamada **Items** con estos encabezados en la primera fila:

| Columna | Contenido |
| --- | --- |
| Product | Nombre del producto |
| Quantity | Unidades pendientes o disponibles |
| Category | Categoría del producto |
| Estimated price | Columna heredada, conservada por compatibilidad e ignorada por la aplicación |
| Status | `Shopping` para la lista o `Pantry` para la despensa |

La aplicación utiliza la columna Status para separar los productos de la lista y del inventario. La columna Estimated price ya no se muestra ni se utiliza.

## Archivos

- **Código.js:** servidor de Apps Script. Sirve la interfaz, gestiona la autenticación, crea las copias personales y lee o modifica los datos de la hoja.
- **Index.html:** interfaz, estilos, traducciones y lógica del navegador.
- **.clasp.json:** configuración de clasp del proyecto.
- **appsscript.json:** configuración del runtime de Apps Script y la zona horaria.

## Configuración y despliegue

1. Comprueba que `ID_HOJA` en Código.js identifica la hoja original con la pestaña Items y los encabezados indicados arriba.
2. Desde el editor de Apps Script, ejecuta `initializeUserTemplate` como propietario una vez. La función prepara la plantilla vacía que se copiará al Drive de cada usuario.
3. Si utilizas clasp, sube los archivos con `clasp push`.
4. Despliega como aplicación web con **Ejecutar como: usuario que accede** y acceso para usuarios con cuenta de Google (`ANYONE`), no para usuarios anónimos (`ANYONE_ANONYMOUS`).
5. Abre la URL del despliegue e inicia sesión con Google. Cada usuario autoriza los permisos solicitados; su primera entrada crea su hoja personal y las siguientes usan esa copia.

Cada usuario controla su archivo desde Google Drive y puede decidir si lo comparte. El fondo personalizado y el municipio se guardan en el almacenamiento local del navegador, separados por cuenta, y no forman parte de la hoja de cálculo. Apps Script puede reconocer automáticamente una sesión de Google ya abierta en el navegador; para usar otra cuenta, selecciona esa cuenta antes de abrir la aplicación o usa una ventana privada.
