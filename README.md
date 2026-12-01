# Despensa y lista de la compra

Aplicación web para organizar la compra del hogar y controlar las cantidades disponibles en la despensa. Está construida como una práctica de 2.º de SMR con Google Apps Script, HTML, CSS y JavaScript sin frameworks ni bibliotecas externas. Google Sheets almacena los datos.

## Funcionalidades

- **Diseño adaptable:** las tarjetas de formulario, lista de compra e inventario se reorganizan para pantallas pequeñas.
- **Modo claro y oscuro:** el botón de la cabecera alterna los temas y guarda la preferencia en el navegador.
- **Añadir productos:** formulario con nombre, cantidad y categoría. Valida los campos y la cantidad.
- **Categorías:** Comida, Limpieza, Cuidado Personal, Electricidad y Electrónica, Bricolaje, Jardinería, Mecánica, Otros, y Salud y productos farmacéuticos.
- **Ordenar la lista:** pulsar las cabeceras ordena por elemento, cantidad o categoría. Un segundo clic invierte el orden.
- **Registrar compras:** permite indicar las unidades compradas. Al guardar, pasan a la despensa; si quedan unidades pendientes, el producto permanece en la lista.
- **Eliminar de la lista:** permite descartar un producto que ya no se desea comprar.
- **Controlar el inventario:** el botón −1 resta una unidad. Al llegar a cero, el producto permanece en la despensa y aparece un aviso rojo para volver a comprar.
- **Mensajes de estado:** comunica el resultado de las operaciones y los errores.
- **Persistencia:** los datos se leen y guardan en Google Sheets.
- **Cerrar sesión:** revoca el token temporal de la aplicación y vuelve a la pantalla de acceso sin borrar los datos.

## Estructura de la hoja

La pestaña de Google Sheets debe llamarse **Items** y tener una fila de encabezados con estas columnas, en este orden:

| Columna | Contenido |
| --- | --- |
| Product | Nombre del producto |
| Quantity | Unidades disponibles o pendientes |
| Category | Categoría |
| Estimated price | Columna antigua, ignorada por la aplicación |
| Status | Shopping para la lista o Pantry para la despensa |

La fila 1 contiene los encabezados. La aplicación asigna el estado al guardar productos y lo usa para separar la lista del inventario.

## Archivos

- **Código.js:** servidor de Apps Script. Sirve la página, valida operaciones y lee o modifica filas de la hoja.
- **Index.html:** interfaz, estilos, modo oscuro y lógica del navegador.
- **.clasp.json:** configuración de clasp del proyecto existente.
- **appsscript.json:** configuración del runtime de Apps Script y zona horaria.

## Cuentas Google y copias personales

La aplicación identifica al usuario mediante su cuenta Google. Google gestiona la contraseña; la aplicación nunca la solicita ni la almacena. En la primera entrada se crea una copia vacía de la pestaña Items en la raíz del Drive de esa cuenta. Las operaciones de lectura y escritura se ejecutan como el usuario conectado y usan su copia personal. El municipio elegido y las marcas del calendario se aíslan por cuenta en ese navegador. Al cerrar sesión se revoca la sesión temporal de la aplicación; la sesión de Google del navegador puede seguir activa y Google podría reconocer la cuenta al volver.

La columna antigua Estimated price se conserva en las hojas para compatibilidad con la plantilla original. La aplicación ya no la lee ni la muestra; las filas nuevas la dejan vacía.

## Configuración y despliegue

1. Comprueba que `ID_HOJA` en Código.js identifica una hoja con la pestaña Items y encabezados Product, Quantity, Category, Estimated price y Status.
2. Desde el editor de Apps Script, selecciona y ejecuta `initializeUserTemplate` una vez como propietario. Crea y comparte una copia vacía de Items como plantilla de solo lectura; elimina las demás pestañas y borra todas las filas de datos antes de compartirla.
3. Si utilizas clasp, sube los archivos al proyecto con `clasp push`.
4. Despliega como Aplicación web con **Ejecutar como: usuario que accede** y acceso para **cualquier usuario con cuenta de Google** (`ANYONE`), no para usuarios anónimos (`ANYONE_ANONYMOUS`). Así Google solicita iniciar sesión antes de cargar la aplicación. Cada usuario autoriza los permisos de Google solicitados.
5. Abre la URL del despliegue e inicia sesión con Google. La primera entrada crea su hoja personal; las siguientes reutilizan esa copia.

La plantilla compartida no contiene datos personales. Cada usuario es propietario de su propia copia y controla si la comparte desde Drive. La interfaz llama al servidor con `google.script.run` y no utiliza contraseñas propias de la aplicación. Como se solicita acceso a Drive, las cuentas externas al dominio del propietario pueden ver una advertencia de aplicación sin verificar hasta configurar la verificación OAuth de Google.

Apps Script no admite bien varias cuentas Google abiertas a la vez en el mismo navegador. Para usar una cuenta distinta, cambia de cuenta antes de abrir la aplicación o abre una ventana privada e inicia sesión allí solo con la cuenta deseada.

## Uso

1. Escribe un elemento, indica su cantidad y selecciona una categoría.
2. Añádelo a la lista y pulsa las cabeceras para ordenarla.
3. Después de comprar, selecciona cuántas unidades se compraron y pulsa Guardar.
4. En la despensa, pulsa −1 cada vez que consumas una unidad.
5. Elimina de la lista los elementos que ya no quieras comprar.

