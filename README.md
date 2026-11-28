# Despensa y lista de la compra

Aplicación web para organizar la compra del hogar y controlar las cantidades disponibles en la despensa. Está construida como una práctica de 2.º de SMR con Google Apps Script, HTML, CSS y JavaScript sin frameworks ni bibliotecas externas. Google Sheets almacena los datos.

## Funcionalidades

- **Diseño adaptable:** las tarjetas de formulario, lista de compra e inventario se reorganizan para pantallas pequeñas.
- **Modo claro y oscuro:** el botón de la cabecera alterna los temas y guarda la preferencia en el navegador.
- **Añadir productos:** formulario con nombre, cantidad, categoría y precio estimado por unidad. Valida los campos y los valores numéricos.
- **Categorías:** Comida, Limpieza, Cuidado Personal, Electricidad y Electrónica, Bricolaje, Jardinería, Mecánica, Otros, y Salud y productos farmacéuticos.
- **Ordenar la lista:** pulsar las cabeceras ordena por elemento, cantidad, categoría o precio. Un segundo clic invierte el orden.
- **Coste estimado:** suma el precio por unidad multiplicado por la cantidad pendiente de cada producto.
- **Registrar compras:** permite indicar las unidades compradas. Al guardar, pasan a la despensa; si quedan unidades pendientes, el producto permanece en la lista.
- **Eliminar de la lista:** permite descartar un producto que ya no se desea comprar.
- **Controlar el inventario:** el botón −1 resta una unidad. Al llegar a cero, el producto permanece en la despensa y aparece un aviso rojo para volver a comprar.
- **Mensajes de estado:** comunica el resultado de las operaciones y los errores.
- **Persistencia:** los datos se leen y guardan en Google Sheets.

## Estructura de la hoja

La pestaña de Google Sheets debe llamarse **Items** y tener una fila de encabezados con estas columnas, en este orden:

| Columna | Contenido |
| --- | --- |
| Product | Nombre del producto |
| Quantity | Unidades disponibles o pendientes |
| Category | Categoría |
| Estimated price | Precio estimado por unidad |
| Status | Shopping para la lista o Pantry para la despensa |

La fila 1 contiene los encabezados. La aplicación asigna el estado al guardar productos y lo usa para separar la lista del inventario.

## Archivos

- **Código.js:** servidor de Apps Script. Sirve la página, valida operaciones y lee o modifica filas de la hoja.
- **Index.html:** interfaz, estilos, modo oscuro y lógica del navegador.
- **.clasp.json:** configuración de clasp del proyecto existente.
- **appsscript.json:** configuración del runtime de Apps Script y zona horaria.

## Configuración y despliegue

1. En Código.js, configura la constante ID_HOJA con el ID de la hoja de cálculo que contiene la pestaña Items.
2. Comprueba que la primera fila de Items tenga los cinco encabezados indicados arriba.
3. Si utilizas clasp, sube los archivos al proyecto con el comando clasp push desde la carpeta del proyecto.
4. En Apps Script, despliega el proyecto como Aplicación web y autoriza el acceso a la hoja cuando se solicite.
5. Abre la URL del despliegue para usar la aplicación.

La interfaz llama al servidor con google.script.run. No usa fetch, frameworks, bibliotecas externas ni bases de datos distintas de Google Sheets.

## Uso

1. Escribe un elemento, indica su cantidad, selecciona una categoría e introduce su precio por unidad.
2. Añádelo a la lista y pulsa las cabeceras para ordenarla.
3. Después de comprar, selecciona cuántas unidades se compraron y pulsa Guardar.
4. En la despensa, pulsa −1 cada vez que consumas una unidad.
5. Elimina de la lista los elementos que ya no quieras comprar.

El coste total es una estimación de las unidades que siguen pendientes en la lista; no representa necesariamente el precio final de caja.
