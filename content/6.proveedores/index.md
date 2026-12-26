---
title: Proveedores
description: 'El proveedor de cada tienda: de dónde salen los productos y dónde se hacen los pedidos.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

## Qué es

De dónde salen los productos y a quién se le compra cada venta.

- Un [proveedor](/glosario/provider) es una fuente de dropshipping: su catálogo aparece en la tienda y los pedidos se hacen ahí automáticamente. No es una [integración](/glosario/integration): es una parte de la [configuración](/glosario/settings) de la tienda ([la decisión](/proveedores/decisiones/proveedor-no-es-integracion)). Las cuentas con las que se compra son de Merkaly, no de la tienda.
- Hoy el único proveedor es [AliExpress](/glosario/aliexpress). Merkaly compra con un [pool de cuentas](/glosario/account-pool) propias que comparten todas las tiendas; el equipo las conecta, activa y desconecta desde el dashboard y el comerciante nunca ve ninguna ([la decisión](/proveedores/decisiones/pool-de-cuentas)). Cada compra nueva va a la primera [cuenta](/glosario/supplier-account) activa; si AliExpress la bloquea, pasa a la siguiente, y si no queda ninguna, la compra espera y se pide sola cuando vuelve a haber una.
- El proveedor alimenta el [catálogo](/catalogo) (importar y sincronizar) y los [pedidos](/pedidos) (cotizar, comprar, seguir y cancelar).
- Cada tienda vende en un solo [mercado](/glosario/market) (hoy Brasil). Las lecturas usan ese país; el costo real se recotiza con el destino del pedido.
- El comprador nunca ve al proveedor. Los documentos internos sí lo nombran.

## Qué hace Merkaly con AliExpress

| Qué | Cómo |
| --- | --- |
| Buscar en su catálogo | Por texto, de 20 en 20; cada producto dice si la tienda ya lo tiene. Sin texto se sugieren productos de hasta 4 categorías de la tienda, intercalados y sin repetir: primero las que más unidades venden (ventas pagadas) y luego las que más productos tienen. Si no llenan la primera página, se suma la categoría superior de las que traen pocos, y lo que falte se completa con las recomendaciones de AliExpress; una tienda sin catálogo ve solo esas recomendaciones. Con el orden "Más vendidos" no se intercalan: va primero el que más vendió, de cualquiera de esas categorías. Si una categoría falla, se muestran las demás. El costo de la lista es aproximado: el real se lee en la vista previa |
| Importar un producto | Vista previa y luego importación, siempre releyendo al proveedor. Solo entran las variantes con un origen que entrega en el país del mercado |
| Sincronizar | En cola y en segundo plano: cuando un comprador agrega el producto al carrito, cuando el comerciante lo pide y [cada cierto tiempo](/proveedores/decisiones/sincronizacion-en-cola#sincronización-periódica) |
| Cotizar | Costo, stock y flete por línea; el impuesto de importación sale de las reglas del proveedor |
| Comprar | Una solicitud sin pagar por grupo de envío de la compra (tienda, servicio y origen; Choice junto), con una cuenta activa del pool; Merkaly la paga en esa cuenta |
| Seguir | Avisos de pedido (mensaje 53), que encuentran la tienda por la [clave del pedido en la cobranza](/glosario/provider-order-charge-key) de la venta, más la relectura del pedido y del tracking con la cuenta que lo creó |
| Cancelar | AliExpress no lo permite por api: el pedido queda sin pagar y se cierra solo |

## Lo que AliExpress no dice

- **Choice**: no hay un campo que lo diga. Solo el flete lo insinúa (puede ser envío de plataforma) y trae el umbral de envío gratis en la moneda del mercado. Un umbral de 0 (como en AliExpress Selection Standard) se cotiza como envío gratis: en los pedidos reales AliExpress descuenta todo el flete. Sin ese dato, la línea paga el flete de su tienda. El flete cobrado se mide en cada pedido (flete base y descuento) y se avisa si un envío cotizado gratis termina cobrado.
- **Impuesto de importación**: ninguna llamada lo cotiza. Cada proveedor trae sus reglas por país: AliExpress cobra por pedido (uno por tienda y servicio de envío) con las reglas de la Receita y el ICMS del estado del comprador. Un envío desde el mismo país no paga. Ver [la decisión](/proveedores/decisiones/impuestos-de-importacion) y [el flujo](/flujos/calcular-impuestos).
- **Ciudades**: solo acepta las de su propia lista. El checkout y la edición de la entrega la validan; si la lista no responde, aceptan la ciudad con un aviso.
- **Plazo de pago**: cada pedido sin pagar tiene el suyo, de 2 horas a 20 días.
- **Sandbox**: no hay. providers tiene un modo sandbox (`SANDBOX_MODE=true`): todo es AliExpress real (conexión, productos, cotizaciones, impuestos, direcciones, avisos) menos crear el pedido, que se simula con pedidos `sbx_` que se pagan y avanzan solos. Ver [la decisión](/proveedores/decisiones/servicio-de-proveedores). Una [tienda de prueba](/glosario/store-mode) usa ese sandbox en cada llamada, aunque providers corra en modo real: nunca crea un pedido real en AliExpress.

## Valores de las opciones

Cada propiedad trae el alias del vendedor y el valor estándar. Se muestra el que dice más (letras, después otro contenido, después un número suelto).

| Alias | Estándar | Se muestra |
| --- | --- | --- |
| 35-36 | 0 | 35-36 |
| 2 | Azul | Azul |
| 1 Pairs green | Ouro | 1 Pairs green |
| 2 | 0 | 2 (0), con aviso |

## Entidades

Toca una entidad para ver sus campos clave y con qué se relaciona. Las punteadas son de otro dominio.

::content-entity-map{domain="proveedores"}
::

## Ciclos de vida

::content-lifecycle-list{domain="proveedores"}
::

## Flujos

::content-flow-list{domain="proveedores"}
::

::content-flow{flow="conectar-aliexpress"}
::

## Decisiones

- [El proveedor no es una integración](/proveedores/decisiones/proveedor-no-es-integracion)
- [Pool de cuentas de AliExpress](/proveedores/decisiones/pool-de-cuentas)
- [Pedido del proveedor por la cobranza](/proveedores/decisiones/pedido-por-la-cobranza)
- [Control de costo antes de pagar al proveedor](/proveedores/decisiones/control-de-costo-antes-de-pagar)
- [Una cuenta de AliExpress por organización](/proveedores/decisiones/cuenta-por-organizacion) (reemplazada)
- [Cuenta de catálogo de Merkaly](/proveedores/decisiones/cuenta-de-catalogo) (reemplazada)
- [Servicio de proveedores separado y sin estado](/proveedores/decisiones/servicio-de-proveedores)
- [Las fotos del proveedor se copian a nuestro almacenamiento](/proveedores/decisiones/copia-de-fotos)
- [La sincronización de productos va por una cola](/proveedores/decisiones/sincronizacion-en-cola)
- [Solo la cuenta propia del comerciante](/proveedores/decisiones/solo-cuenta-propia) (reemplazada)
- [Un solo mercado por tienda](/proveedores/decisiones/mercado-unico)
- [Solo se importan orígenes con entrega](/proveedores/decisiones/solo-origenes-con-entrega)

## En el código

| Dónde | Qué hay |
| --- | --- |
| [api.merkaly.io `src/tenant/settings`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/settings) | Archivos `provider.*`: pool de cuentas, lista de espera, importación de productos, sincronización, cotización y pedidos |
| [api.merkaly.io `src/application/dashboard/controllers/settings.provider.account.controller.ts`](https://github.com/merkaly-io/api.merkaly.io/blob/master/src/application/dashboard/controllers/settings.provider.account.controller.ts) | Cuentas del pool desde el dashboard: listar, conectar, activar, desconectar (solo el equipo de Merkaly) |
| [webhooks.merkaly.io `src`](https://github.com/merkaly-io/webhooks.merkaly.io/tree/master/src) | La puerta de los avisos de AliExpress |

## Glosario

::content-glossary{domain="proveedores"}
::
