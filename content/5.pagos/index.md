---
title: Pagos
description: 'Cómo cobra Merkaly, cuánto se queda, cuándo le paga al comerciante y cómo se reembolsa.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

> **Estado (2026-12-23):** esta página describe el modelo decidido el 2026-12-23, que todavía no se publicó. Hasta entonces sigue funcionando el anterior: cuenta de pago por tienda, tarifa de servicio en Free y factura en Variable. Ver [Merkaly cobra todas las ventas y le paga al comerciante cada mes](/pagos/decisiones/merkaly-cobra-y-paga-cada-mes).

## Qué es

Cómo se cobra una venta, cuánto se queda Merkaly, cuándo le paga al comerciante y cómo se devuelve el dinero.

- Todas las ventas se cobran en la [cuenta de Merkaly](/glosario/merkaly-main-account) en el [proveedor de pagos](/glosario/gateway). No hay subcuentas por tienda ni verificación del comerciante.
- El comerciante da solo sus datos básicos (nombre, CPF o CNPJ y teléfono) y su clave Pix.
- Merkaly se queda con una [comisión](/glosario/commission) de la ganancia de cada venta concluida: el 20 % en Free, o los primeros R$ 10 de cada producto en el mes en Variable.
- El día 1 de cada mes Merkaly le [paga al comerciante](/glosario/merchant-payment) el resto, por Pix.
- El comprador paga con [tarjeta](/glosario/charge-method-card) (una sola cuota), con [boleto](/glosario/charge-method-boleto) o con [Pix](/glosario/charge-method-pix). La tienda ofrece los métodos que tiene habilitados y que además están activos en la cuenta de Merkaly.
- En el extracto de la tarjeta aparece Merkaly con el nombre de la tienda. En Pix y boleto aparece solo Merkaly.
- Los [reembolsos](/glosario/refund) los emite Merkaly en el momento. Los [contracargos](/glosario/chargeback) también los asume Merkaly.
- El [api](/glosario/api) guarda todos los registros y las reglas. Solo [payments](/glosario/payments) habla con el proveedor, y no guarda estado.
- Ni el comprador ni el comerciante ven el nombre del proveedor de pagos. Donde hay que nombrarlo, es [Stripe](/glosario/stripe).
- El estado del pago es consecuencia del estado de la venta: lo mueven los flujos de la venta, nunca una persona.
- Toda operación se hace en Merkaly, nunca en el panel de Stripe. Un reembolso hecho ahí no se aplica a la venta y se corrige a mano ([decisión](/plataforma/decisiones/operaciones-solo-en-merkaly)).
- El dinero siempre va en centavos enteros, en BRL.

## El camino del dinero

```mermaid
flowchart LR
  B["Comprador"] -- "tarjeta, boleto o Pix" --> M["Cuenta de Merkaly"]
  M -- "el día 1, por Pix: ganancia menos comisión" --> T["Comerciante"]
  M -- "reembolso, en el momento" --> B
  M -- "costo de la compra" --> P["Proveedor de productos"]
```

## Quién paga qué

| Qué | Quién lo paga |
| --- | --- |
| El pedido (ítems, flete, impuestos) | el comprador, a Merkaly |
| La [tarifa de procesamiento](/glosario/processing-fee) | el comprador, según el método que elige ([decisión](/pagos/decisiones/comprador-paga-la-fee)) |
| El costo de la compra al proveedor de productos | Merkaly, con lo que pagó el comprador |
| La [comisión de Merkaly](/glosario/commission) | el comerciante, de la ganancia de sus ventas concluidas |
| Las tarifas de una venta cancelada | quien canceló. Las del comerciante se descuentan de su próximo pago ([decisión](/pagos/decisiones/quien-cancela-paga-las-tarifas)) |
| Un reembolso o un contracargo después del pago al comerciante | Merkaly |

## Cuándo recibe el comerciante su dinero

| Momento | Qué pasa |
| --- | --- |
| El comprador paga | El dinero entra a la cuenta de Merkaly. Todavía no se le debe nada al comerciante |
| La venta se concluye | El comprador confirma que recibió, o pasan 7 días desde la entrega. Se calcula la comisión y se anota lo que le toca al comerciante ([liberación](/glosario/release)) |
| El día 1 del mes siguiente | Merkaly paga por Pix todas sus ventas concluidas, aunque el proveedor de pagos no haya depositado todavía las tarjetas |

La ganancia de cada línea se calcula en el checkout (precio de venta menos costo del proveedor) y se guarda en el pago ([split](/glosario/split)). Mira los recorridos en [Registrar la ganancia de una venta concluida](/flujos/liberar-ganancia) y [Pagarle al comerciante](/flujos/pago-al-comerciante).

## Reembolsos y contracargos

Merkaly le devuelve el dinero al comprador en el momento cuando se cancela una venta antes de pagarle al proveedor de productos. Después de la entrega el comprador no pide el reembolso en el store: contacta a la tienda y el caso se atiende a mano ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)). La solicitud que aprueba el comerciante está en pausa ([decisión](/pedidos/decisiones/reembolso-con-aprobacion)).

| Caso | Qué pasa con el comerciante |
| --- | --- |
| La venta se cancela o se reembolsa antes de concluirse | Nunca llega a contar: no hay comisión ni pago |
| Se reembolsa después de concluida, antes del pago | Sale de su próximo pago y se descuenta del [contador](/glosario/product-commission-counter) |
| Se reembolsa después del pago | Nada: lo asume Merkaly |
| Contracargo perdido antes del pago | Esa venta no se le paga. Lo demás que se haya perdido lo asume Merkaly |
| Contracargo perdido después del pago | Nada: lo asume Merkaly |
| Reembolso de un boleto | El proveedor no puede reembolsarlo. El proceso está por definir |

Lo único que el comerciante puede [deber](/glosario/debt) son las tarifas de una venta que se canceló por su causa. No bloquea nada: la tienda sigue vendiendo.

## Métodos de pago

| Método | Cómo se confirma | Reembolso |
| --- | --- | --- |
| [Tarjeta](/glosario/charge-method-card) | En el navegador del comprador, en una sola cuota | Por el proveedor, en el momento |
| [Boleto](/glosario/charge-method-boleto) | En hasta 3 días hábiles | No se puede por el proveedor. Por definir, cuando llegue el primer pedido |
| [Pix](/glosario/charge-method-pix) | En el momento, con el QR o el código copia y pega. Vence a las 4 horas | Por definir: todavía no se probó un reembolso de Pix |

## Lo que Merkaly le cobra a la tienda

Solo la [comisión](/glosario/commission), según su [plan](/glosario/store-plan) ([Planes](/tienda/planes)). No hay suscripción, tarjeta ni factura, y el comprador ya no paga tarifa de servicio.

El comprador sí paga la [tarifa de procesamiento](/glosario/processing-fee) del método que elige, en la línea [Fee](/glosario/fee), en toda tienda y con cualquier plan.

::content-flow{flow="comprador-paga-fee"}
::

## Subcuentas

Quedan para una fase futura: hoy no se abren nuevas y ninguna tienda las necesita para vender. Las tiendas que ya tienen una [cuenta de pago](/glosario/payment-account) ven su saldo, solo de lectura, hasta que llegue a cero. El contrato de payments las conserva, y sus recorridos siguen documentados: [Cuenta de pago de la tienda](/ciclos/payment-account), [Abrir la cuenta de pago de la tienda](/flujos/abrir-cuenta-pago) y [Transferencia automática al banco](/flujos/transferencia-al-banco).

## Lo que ve Merkaly

El [cockpit financiero](/pagos/cockpit-financiero) del dashboard junta, para un período, el [volumen procesado](/glosario/processed-volume), la [receita Merkaly](/glosario/merkaly-revenue) (realizada, a realizar y perdida), el [dinero en riesgo](/glosario/money-at-risk) y la caja de la cuenta de la plataforma.

## Entidades

Toca una entidad para ver sus campos clave y con qué se relaciona. Las punteadas son de otro dominio.

::content-entity-map{domain="pagos"}
::

## Ciclos de vida

::content-lifecycle-list{domain="pagos"}
::

## Flujos

::content-flow-list{domain="pagos"}
::

El reembolso de una venta pagada:

::content-flow{flow="reembolso-pago"}
::

## Decisiones

- [Merkaly cobra todas las ventas y le paga al comerciante cada mes](/pagos/decisiones/merkaly-cobra-y-paga-cada-mes) (el modelo vigente: una sola cuenta, comisión sobre la ganancia y pago mensual por Pix)
- [El proveedor no es una integración](/proveedores/decisiones/proveedor-no-es-integracion) (proveedor, gateway, integración y configuración)
- [Los compradores son clientes de Merkaly](/pagos/decisiones/compradores-clientes-de-merkaly) (un cliente por comprador en la cuenta de la plataforma)
- [Las cuentas de pago usan Accounts v2](/pagos/decisiones/cuentas-de-pago-accounts-v2) (para una fase futura)
- [payments no guarda estado](/pagos/decisiones/payments-sin-estado)
- [Un solo estado del cobro](/pagos/decisiones/un-solo-estado-del-cobro)
- [Un reembolso negado tiene su propio estado](/pagos/decisiones/reembolso-negado)
- [El comprador paga la tarifa de procesamiento, en una sola línea Fee](/pagos/decisiones/comprador-paga-la-fee) (la comisión del proveedor de pagos, por método)
- [El plan y el modo de la tienda viven en el directorio](/pagos/decisiones/plan-y-modo-en-el-directorio)
- [La receita transaccional se realiza a los 7 días de la entrega](/pagos/decisiones/receita-realizada-a-los-7-dias) (propuesta, el cockpit financiero del dashboard)
- [Un cobro que llega disputado retiene la venta](/pagos/decisiones/cobro-disputado-retiene-la-venta) (el contracargo antes de confirmar el pago)
- [Un cobro reembolsado antes de confirmar el pago cancela la venta](/pagos/decisiones/cobro-reembolsado-cancela-la-venta) (el reembolso en el proveedor antes de confirmar el pago)
- [Toda operación se hace en Merkaly](/plataforma/decisiones/operaciones-solo-en-merkaly) (un reembolso en el panel de Stripe no se aplica a la venta)
- [Los intentos de pago fallidos quedan en el historial de la venta](/pagos/decisiones/intentos-fallidos-en-el-historial) (la tarjeta rechazada o la autenticación fallida, sin datos de la tarjeta)
- [Quien cancela paga las tarifas de una venta cancelada](/pagos/decisiones/quien-cancela-paga-las-tarifas) (comprador: descontadas del reembolso; comerciante: de su próximo pago; o Merkaly)

Reemplazadas, se conservan como historia:

- [Un mensaje por proveedor de pagos](/pagos/decisiones/un-mensaje-por-proveedor)
- [Cobrar en la cuenta de Merkaly con split del 100 %](/pagos/decisiones/cobro-en-cuenta-merkaly)
- [Retiros solo manuales](/pagos/decisiones/retiros-manuales)
- [Merkaly presta lo que falta de un reembolso](/pagos/decisiones/merkaly-presta-reembolsos)
- [El split manda a la tienda solo su lucro](/pagos/decisiones/split-solo-el-lucro)
- [Quién absorbe la tarifa del Pix en un reembolso](/pagos/decisiones/tarifa-en-reembolsos)
- [El plan actual de la tienda vive en Auth0](/pagos/decisiones/plan-en-auth0)
- [La plataforma cobra y libera por paquete entregado](/pagos/decisiones/plataforma-cobra-y-libera)
- [La ganancia de la tienda sale al pagar y espera 30 días en su cuenta](/pagos/decisiones/ganancia-al-pagar)
- [Planes Free y Variable, con tarifa de servicio](/pagos/decisiones/planes-free-y-variable)
- [El medidor del plan solo recibe uso si los entornos coinciden](/pagos/decisiones/medidor-con-entornos-iguales)
- [La deuda de un contracargo perdido es lo que la plataforma perdió de verdad](/pagos/decisiones/deuda-del-contracargo-perdido)
- [Las deudas de la tienda se cobran de su cuenta](/pagos/decisiones/deudas-se-cobran-de-la-cuenta)
- [Un reconciliador recupera los avisos perdidos](/pagos/decisiones/reconciliador) (retirada)

## Por definir

- Qué plan usa una venta cuando la tienda cambia de plan a mitad de mes, cómo se redondea el 20 % y qué pasa si las tarifas del comerciante superan su próximo pago.
- El proceso para reembolsar un boleto, y confirmar que un Pix se reembolsa por el proveedor.
- La validación del modelo con el abogado y con el contador.
- Tres preguntas abiertas con Stripe: usar el saldo antes de los 30 días, emisión de tarjetas en Brasil y el plazo máximo de retención.

## En el código

| Dónde | Qué hay |
| --- | --- |
| [Contrato de payments](/tecnico/payments/contract) | El contrato entre el api y payments: rutas HTTP, eventos y errores |
| [Eventos de Stripe](/tecnico/webhooks/stripe) | Cómo entran los avisos del proveedor por webhooks |
| [api.merkaly.io `src/tenant/settings`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/settings) | Archivos `gateway.*`: los métodos de pago de la tienda y el cliente HTTP de payments |
| [api.merkaly.io `src/application/dashboard`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/application/dashboard) | Los reportes del dashboard, entre ellos el cockpit financiero |
| [api.merkaly.io `src/tenant/finance`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/finance) | Registros: pagos, liberaciones, reembolsos, contracargos y deudas |

## Glosario

::content-glossary{domain="pagos"}
::
