---
title: Pedidos
description: 'Ventas al comprador, compras al proveedor y envíos.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

## Qué es

Cómo una venta pasa del carrito a la puerta del comprador.

- La [venta](/glosario/sale) es lo que el comprador compró. Nace solo en el checkout del store y se cobra online; el admin no crea ni importa ventas.
- Para cumplirla, la tienda hace una [compra](/glosario/purchase) al proveedor por cada cuenta del proveedor. Con el pago online confirmado, esa compra es [automática](/glosario/procurement).
- El proveedor despacha en uno o varios [envíos](/glosario/shipment), cada uno con su seguimiento. Una compra está `SHIPPED` cuando salió del depósito del proveedor rumbo al destino y `DELIVERED` cuando el proveedor informa que el comprador la recibió.
- El estado de la venta **se deriva** del pago, las compras y los envíos. Nadie lo escribe.
- El comprador nunca ve al proveedor: ni su nombre, ni sus links, ni sus códigos.
- Cómo se arma lo que paga el comprador (productos, flete, impuestos y tarifa) y qué cobra el proveedor: [Cómo se arma el cobro](/pedidos/cobro).

## Tres dominios, una venta

| Dominio | Pregunta | Estados |
| --- | --- | --- |
| Pagos | ¿Pagó el comprador? | `PENDING` `PAID` `DISPUTED` `CANCELLED` `REFUND_PENDING` `REFUND_PROCESSING` `REFUND_DENIED` `REFUNDED` `CHARGED_BACK` |
| Pedidos | ¿Se compró al proveedor? | [Estado de la compra](/ciclos/purchase-status) |
| Pedidos (logística) | ¿Dónde está el paquete? | [Estado del envío](/ciclos/shipment-status) |
| Pedidos | Resumen para comerciante y comprador | [Estado de la venta](/ciclos/sale-status), derivado |

## Cómo se deriva el estado de la venta

La primera regla que se cumple gana.

| Estado | Regla |
| --- | --- |
| `REFUNDED` | El comerciante aprobó la [solicitud de reembolso](/glosario/refund-request) y el pago está reembolsado. Final. En pausa con la solicitud: hoy ninguna venta llega acá. |
| `CANCELLED` | La venta fue cancelada, el pago está cancelado, o está reembolsado o contracargado sin compra viva pagada en el proveedor. |
| `CHARGED_BACK` | El pago está contracargado (disputa perdida) y hay una compra viva pagada en el proveedor: el pedido sigue, pero el dinero volvió al comprador. Final, también después de la entrega o de concluir. No cuenta como ingreso ([decisión](/pedidos/decisiones/venta-contracargada)). |
| `AWAITING_PAYMENT` | El pago no está pagado (ni en disputa). |
| `DELIVERED` | Sin compras vivas y todos los envíos sin compra del proveedor entregados por el seguimiento. El comerciante nunca marca entregas ([decisión](/pedidos/decisiones/sin-entregado-manual)) y hoy ninguna ruta crea envíos sin compra. |
| `PROVIDER_CANCELLED` | Sin compras vivas y una compra ya pedida fue cancelada por el proveedor. |
| `TO_ORDER` | Pagada, sin compra viva pedida todavía (ninguna, o todas `TO_PLACE` o `FAILED`). Si el cobro llegó con un contracargo antes de confirmar el pago, queda retenida en `TO_ORDER` hasta resolver la disputa. Con cualquier contestación abierta no se le pide al proveedor ([decisión](/pagos/decisiones/cobro-disputado-retiene-la-venta)). |
| `DELIVERED` | El proveedor informa recibidas todas las compras vivas (`DELIVERED`), o todas salieron del proveedor (`SHIPPED` o `DELIVERED`) y cada envío con seguimiento está entregado. |
| `COMPLETED` | Entregada (cualquiera de las dos reglas de `DELIVERED`) y además el comprador confirmó que recibió, o pasaron 7 días desde la entrega con el pago pagado y sin reembolso ni solicitud de reembolso abiertos (una solicitud abierta suspende la ventana). Final. |
| `SHIPPED` | Todas las compras vivas salieron del proveedor (`SHIPPED` o `DELIVERED`) y cada envío está en tránsito o entregado. |
| `TO_PAY` | Una compra viva está pedida pero sin pagar en el proveedor. La paga Merkaly, en la cuenta del pool que creó el pedido; el comerciante no tiene nada que hacer. |
| `ORDERED` | En cualquier otro caso: pedida y pagada, esperando el despacho. |

Un envío `PENDING` se ignora si otro ya se mueve. Un envío en `EXCEPTION` nunca mueve la venta solo: el admin lo marca y el comerciante decide.

## Quién puede hacer qué

| Acción | Quién | Cuándo | Qué pasa |
| --- | --- | --- | --- |
| Cancelar | comerciante | `AWAITING_PAYMENT`, `TO_ORDER`, `TO_PAY`, `ORDERED` o `PROVIDER_CANCELLED`, sin compra viva pagada en el proveedor (si no, 409) | Compras sin pagar canceladas; pago pendiente cancelado o pagado reembolsado |
| Cancelar | comprador (pedido propio del store) | `AWAITING_PAYMENT`, o pagada sin compra pagada en el proveedor | Igual que el comerciante, sin aprobación; reembolso total |
| Solicitar reembolso | comprador | En pausa: el store no la ofrece y el api no tiene la ruta | Nada. Para devolver el producto o arrepentirse (CDC art. 49, 7 días desde la entrega), el comprador contacta a la tienda desde "Precisa de ajuda?" y el caso se atiende a mano ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)). Cuando se retome, creará una [solicitud de reembolso](/glosario/refund-request) ([decisión en pausa](/pedidos/decisiones/reembolso-con-aprobacion)) |
| Aprobar reembolso | comerciante, solo en el admin | En pausa con la solicitud de reembolso: hoy no existe | Cuando se retome: reembolso total al comprador y venta `REFUNDED` ([decisión en pausa](/pedidos/decisiones/reembolso-con-aprobacion)) |
| Reintentar reembolso | comerciante, solo en el admin | Venta cancelada con el reembolso debido (`REFUND_PENDING` o `REFUND_DENIED`) | Vuelve a pedir ese reembolso; nunca crea uno nuevo. Tras pagarle al proveedor, el reembolso se atiende a mano ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)) |
| Corregir la entrega | comprador (pedido propio del store) | Una compra de la venta `FAILED` porque el proveedor rechazó el destinatario (`PROVIDER_RECIPIENT_DOCUMENT_INVALID`) o la dirección (`PROVIDER_ADDRESS_INVALID`), dentro de los 3 días del rechazo | Cambia solo lo rechazado (nombre completo y CPF, o la dirección); la compra se vuelve a pedir sola. Si vence el plazo, la venta se cancela con reembolso total; con otra compra ya pagada en el proveedor, solo se cancela la compra rechazada y se reembolsan sus ítems. El comerciante no edita la entrega ([decisión](/pedidos/decisiones/comprador-corrige-la-entrega)) |
| Confirmar recibido | comprador | `SHIPPED`, o `DELIVERED` dentro de los 7 días si todavía no confirmó | Envíos entregados por el comprador; venta `COMPLETED` (cierra la ventana de 7 días) |
| Marcar entregado | nadie | | No existe: ver la [decisión](/pedidos/decisiones/sin-entregado-manual) |

Las acciones del comprador son idempotentes: un doble clic nunca cancela ni reembolsa dos veces. Cancelar antes de que Merkaly le pague al proveedor sigue reembolsando en el momento.

Después de la entrega el comprador no reembolsa nada desde el store: el flujo de devolución con el proveedor de productos (disputa, código de devolución, envío del producto) es manual y no está definido ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)).

## Entidades

Toca una entidad para ver sus campos clave y con qué se relaciona. Las punteadas son de otro dominio.

::content-entity-map{domain="pedidos"}
::

## Ciclos de vida

::content-lifecycle-list{domain="pedidos"}
::

## Flujos

::content-flow-list{domain="pedidos"}
::

La compra automática, paso a paso:

::content-flow{flow="compra-automatica"}
::

## Decisiones

- [El estado de la venta se deriva](/pedidos/decisiones/estado-derivado)
- [No hay "marcar como entregado"](/pedidos/decisiones/sin-entregado-manual)
- [Los descuentos del proveedor son de Merkaly](/pedidos/decisiones/descuentos-del-proveedor)
- [El carrito del comprador con sesión se guarda en el api](/pedidos/decisiones/carrito-guardado)
- [El comprador elige la opción de envío](/pedidos/decisiones/comprador-elige-el-envio)
- [El carrito cotiza con el flete guardado en el producto](/pedidos/decisiones/carrito-cotiza-con-lo-guardado)
- [Flete gratis cuando el proveedor lo cotiza gratis, y Merkaly cubre la diferencia](/pedidos/decisiones/flete-gratis-cubierto-por-merkaly)
- [El lucro de la tienda se fija en el checkout](/pedidos/decisiones/lucro-fijo-en-el-checkout)
- [Checkout en un paso](/pedidos/decisiones/checkout-en-un-paso)
- [La venta se concluye después de la entrega](/pedidos/decisiones/venta-concluida)
- [Sin ventas importadas](/pedidos/decisiones/sin-ventas-importadas)
- [El comprador confirma la recepción paquete por paquete](/pedidos/decisiones/recepcion-por-paquete)
- [El reembolso después de la entrega se solicita y el comerciante lo aprueba](/pedidos/decisiones/reembolso-con-aprobacion) (en pausa)
- [Reembolso tras la entrega, solo a mano por ahora](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)
- [Solo el comprador corrige los datos de entrega rechazados](/pedidos/decisiones/comprador-corrige-la-entrega)
- [El historial de la venta dice quién confirmó la recepción](/pedidos/decisiones/historial-de-la-recepcion) (el comprador o el plazo automático)
- [Correos del pedido al comprador](/pedidos/decisiones/correos-al-comprador)
- [Una venta con el contracargo perdido termina en CHARGED_BACK](/pedidos/decisiones/venta-contracargada) (fuera de las métricas de ingreso)
- [Al vencer la corrección con otra compra pagada se cancela solo la compra rechazada](/pedidos/decisiones/vencer-correccion-cancela-la-compra) (reembolso de sus ítems)
- [Los pedidos abiertos se releen solos](/pedidos/decisiones/relectura-de-pedidos-abiertos) (respaldo de los avisos perdidos)
- [Aviso de venta por WhatsApp al comerciante](/pedidos/decisiones/aviso-de-venta-por-whatsapp)
- [Notificaciones del equipo](/pedidos/decisiones/notificaciones-del-equipo) (cuatro avisos, por push y WhatsApp; cada miembro elige)
- [Avisos push al comprador](/pedidos/decisiones/avisos-push-al-comprador) (confirmado, en camino y llegó)

## En el código

| Dónde | Qué hay |
| --- | --- |
| [api.merkaly.io `src/domain/tenant/order`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/order) | Ventas, compras, checkout, compra automática, cancelación y reembolsos |
| [api.merkaly.io `src/domain/tenant/order/flows`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/order/flows) | Un archivo por flujo de negocio |
| [api.merkaly.io `src/domain/tenant/logistics`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/domain/tenant/logistics) | Envíos y sus eventos de seguimiento |
| [Order lifecycle](/tecnico/api/architecture/order-lifecycle) | Lado técnico del ciclo: servicios, campos y disparadores |

## Glosario

::content-glossary{domain="pedidos"}
::
