---
title: Catálogo
description: 'Productos, variantes, categorías y las páginas de la tienda.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

## Qué es

Lo que la tienda vende y cómo lo muestra.

- Un [producto](/glosario/product) solo nace de una importación del proveedor. Tiene una o más [variantes](/glosario/variant), una por combinación de opciones.
- El precio vive en la variante: [costo, precio de venta y margen](/glosario/variant-price). Cuando el proveedor cambia el costo, el precio de venta se recalcula con el mismo margen.
- El catálogo no tiene stock propio: el stock es el del proveedor. Cada variante guarda el [último stock visto](/catalogo/decisiones/ultimo-stock-visto) para no ofrecer lo que ya no hay, y el [máximo por compra](/catalogo/decisiones/maximo-por-compra) cuando el proveedor lo informa.
- El comprador nunca ve el costo, el margen ni los datos del proveedor. La respuesta de la api a la tienda trae el [precio original](/glosario/variant-price) solo de las variantes con descuento del proveedor. La tarjeta de producto lo muestra tachado, con el porcentaje de descuento, solo si supera el precio de venta de la tienda; el porcentaje es entero y va contra ese precio de venta.
- La home del store se arma con [páginas de la tienda](/glosario/store-page) que el comerciante edita.

## Qué edita cada uno

| Dato | Lo escribe |
| --- | --- |
| Nombre, descripción, póster, activo | el comerciante (admin) |
| Categoría del producto | el proveedor (importación; la sincronización solo la pone si falta) |
| Nombre, descripción, ícono y póster de la categoría | el comerciante (admin) |
| Margen del producto | el comerciante; se aplica a todas sus variantes |
| Precio propio de una variante | el comerciante; reemplaza en esa variante el que sale del margen del producto |
| Variante principal | la importación elige la más barata con stock; después, el comerciante (Configurar o edición del producto) |
| Costo, imágenes, opciones, origen, atributos, rating y vendidos | el proveedor (importación y sincronización) |
| Stock de la variante | el proveedor (importación, sincronización, cotización y checkout) |
| Máximo por compra de la variante | el proveedor (importación, sincronización, cotización y checkout) |
| Salud del producto (provider.state) | el proveedor |

## Variante principal

Es la que la tienda muestra primero: su precio es el del card del producto y su imagen es la imagen principal automática (si el comerciante no eligió otra a mano).

| Pieza | Regla |
| --- | --- |
| Al importar | la variante más barata con stock (si ninguna tiene, la más barata; en empate, la primera del proveedor) |
| Cambiarla | el comerciante la marca en la tabla de variantes, en Configurar o en la edición del producto |
| Variante apagada o [pausada](#precio-por-debajo-del-costo) | no puede ser la principal mientras haya otra a la venta: pasa a la más antigua que sí lo está, con las fotos del producto. No vuelve sola a la anterior |

## Precio

| Pieza | Regla |
| --- | --- |
| Margen | se elige en el producto (de 0 a 1000 %) y se aplica a todas sus variantes. Cambiarlo recalcula todas, también las que tenían precio propio |
| Precio propio | el comerciante puede fijar el precio de una sola variante, por ejemplo para redondearlo. La variante guarda el margen que ese precio implica |
| Margen al importar | el que el comerciante eligió en el detalle del Marketplace (0 % vale), y el producto nace publicado. Si no eligió, o si importó varios a la vez o con un enlace, queda sin definir: el precio de venta es el costo hasta que el comerciante elige un margen. El admin muestra "Defina sua margem" mientras tanto |
| Publicar | exige un margen elegido (0 % vale). Sin eso el producto sigue pendiente de configurar |
| Precio de venta | costo de la variante más su margen, redondeado, en centavos |
| Costo nuevo del proveedor | recalcula el precio de venta con el margen de la variante (un precio propio puede dejar de ser redondo), o al costo si sigue sin definir (sincronización, cotización y checkout). No es un estado del producto: se aplica y listo |
| Ventas ya hechas | guardan su precio; un cambio del catálogo no las toca |

### Precio por debajo del costo

El precio siempre se guarda. Mientras sea menor que el costo del proveedor, la variante queda pausada: la tienda no la vende.

| Pieza | Regla |
| --- | --- |
| Precio igual al costo | se vende |
| Volver a la venta | sola, en cuanto el precio cubre el costo. El interruptor "a la venta" del comerciante no cambia |
| Todas las variantes a la venta están pausadas | la tienda no muestra el producto: ni en listas y búsquedas, ni en su página, el carrito o los favoritos |
| En el admin | la variante lleva la marca "Pausada" en la tabla de precios |
| En el checkout | la cotización vuelve a comparar el precio con el costo del proveedor y rechaza la línea que se vendería por debajo |

## Páginas de la tienda

La home tiene bloques fijos en un orden fijo. El comerciante cambia textos, imágenes y links, u oculta un bloque. No hay borrador: guardar publica.

| Bloque | Qué edita |
| --- | --- |
| Anuncio | hasta 3 mensajes de la barra superior (aparece en todas las páginas) |
| Hero | banner y acción secundaria |
| Destacados | hasta 4 ítems con ícono |
| Colecciones | hasta 4 categorías; las que no tienen productos publicados no se muestran; la que no tiene imagen muestra la foto de uno de sus productos, contando las subcategorías |
| Novedades | título y banner; los productos son los 10 últimos a la venta |
| Tendencias | título; 8 productos |
| Liquidación | banner y código de cupón |
| Ofertas | título y fecha de fin; 4 productos |
| Newsletter | título y texto |
| Pie | los sellos, en el orden elegido |

Lo que no está guardado muestra el contenido de fábrica del store.

## Entidades

Toca una entidad para ver sus campos clave y con qué se relaciona. Las punteadas son de otro dominio.

::content-entity-map{domain="catalogo"}
::

## Ciclos de vida

::content-lifecycle-list{domain="catalogo"}
::

## Flujos

::content-flow-list{domain="catalogo"}
::

::content-flow{flow="importar-producto"}
::

## Decisiones

- [El catálogo solo nace de una importación](/catalogo/decisiones/catalogo-solo-por-importacion)
- [La variante guarda el último stock visto en el proveedor](/catalogo/decisiones/ultimo-stock-visto)
- [Se eliminan las marcas](/catalogo/decisiones/sin-marcas)
- [El store salta una raíz de categorías única](/catalogo/decisiones/raiz-unica-de-categorias)
- [El badge "Frete grátis" se muestra solo si todas las variantes salen gratis](/catalogo/decisiones/badge-frete-gratis)
- [La tienda no vende más unidades que el máximo del proveedor](/catalogo/decisiones/maximo-por-compra)

## En el código

| Dónde | Qué hay |
| --- | --- |
| [api.merkaly.io `src/domain/tenant/catalog`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/catalog) | Productos, variantes, categorías y la regla de precio |
| [api.merkaly.io `src/domain/tenant/content`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/content) | Páginas de la tienda |
| [api.merkaly.io `src/domain/tenant/settings`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/settings) | Importación y sincronización desde el proveedor |

## Glosario

::content-glossary{domain="catalogo"}
::
