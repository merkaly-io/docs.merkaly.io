---
title: Pagos
description: 'Cómo cobra la plataforma, cuándo recibe la tienda su ganancia, cómo se reembolsa y cómo llega el dinero a su banco.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

> **Estado (2026-12-01):** este modelo está decidido. Desde el 2026-12-01 las transferencias al banco son automáticas; desde el 2026-12-19 las deudas se cobran de la cuenta de la tienda. Está desplegado en producción (payments, webhooks, api y frontends) con el proveedor en modo de prueba; el proveedor anterior (Asaas) ya no se usa. Ver [La plataforma cobra y libera por paquete entregado](/pagos/decisiones/plataforma-cobra-y-libera).

## Qué es

Cómo se cobra una venta, cuándo llega la ganancia a la tienda, cómo se devuelve el dinero y cómo llega a la cuenta bancaria de la tienda.

- La plataforma (Merkaly) cobra al comprador. El dinero queda en la [cuenta de la plataforma](/glosario/merkaly-main-account) en el [proveedor de pagos](/glosario/gateway).
- Cada tienda tiene una [cuenta de pago](/glosario/payment-account) en el proveedor, que el comerciante registra en el admin, en un formulario propio de Merkaly (la prueba de vida la toma una página segura alojada por el proveedor).
- La ganancia de la tienda se [libera](/glosario/release) en cuanto el cobro se paga: la parte tienda del [reparto del cobro](/glosario/charge-split) pasa a la cuenta de la tienda y queda retenida ahí hasta 30 días. En la plataforma quedan solo el costo del proveedor y el ingreso de Merkaly, que van al banco de Merkaly todos los días.
- La [comisión de Merkaly](/glosario/commission) se descuenta al liberar y se devuelve si hay reembolso. La fórmula está por definir.
- El comprador paga con [tarjeta](/glosario/charge-method-card) (una sola cuota), con [boleto](/glosario/charge-method-boleto) o con [Pix](/glosario/charge-method-pix). La tienda ofrece solo los métodos que tiene habilitados y que además están activos en su cuenta de pago.
- En el extracto del comprador la vendedora es la tienda: aparece su nombre, no el de Merkaly. El dinero entra a la cuenta de la plataforma y la ganancia de la tienda sale a su cuenta apenas se paga.
- Los [reembolsos](/glosario/refund) los emite la plataforma en el momento. Los [contracargos](/glosario/chargeback) golpean a la plataforma.
- Lo que la tienda queda debiendo es una [deuda](/glosario/debt). Se cobra de la cuenta de la tienda revirtiendo sus transferencias; lo que no alcanza sigue abierto ([decisión](/pagos/decisiones/deudas-se-cobran-de-la-cuenta)).
- El dinero de la cuenta de pago se [transfiere solo](/glosario/withdrawal) a la cuenta bancaria registrada de la tienda. La tienda nunca lo pide: en Brasil el proveedor no permite transferencias a pedido.
- El [api](/glosario/api) guarda todos los registros y las reglas. Solo [payments](/glosario/payments) habla con el proveedor, y no guarda estado.
- El comprador nunca ve el nombre del proveedor de pagos. El comerciante lo ve solo en la página segura de prueba de vida del proveedor y en los enlaces a sus términos que muestra el formulario; los textos propios de Merkaly no lo nombran. Donde hay que nombrarlo, es [Stripe](/glosario/stripe).
- El estado del pago es consecuencia del estado de la venta: lo mueven los flujos de la venta, nunca una persona.
- Toda operación se hace en Merkaly, nunca en el panel de Stripe. Un reembolso hecho ahí no se aplica a la venta y se corrige a mano ([decisión](/plataforma/decisiones/operaciones-solo-en-merkaly)).
- El dinero siempre va en centavos enteros, en BRL.

## El camino del dinero

```mermaid
flowchart LR
  B["Comprador"] -- "tarjeta, boleto o Pix" --> M["Cuenta de la plataforma"]
  M -- "liberación: ganancia de la tienda, al pagar" --> T["Cuenta de la tienda"]
  T -- "transferencia automática" --> K["Cuenta bancaria de la tienda"]
  M -- "reembolso, en el momento" --> B
  T -- "reversa de la liberación" --> M
  M -- "costo de la compra" --> P["Proveedor de productos"]
```

## Quién paga qué

| Qué | Quién lo paga |
| --- | --- |
| El pedido (ítems, flete, impuestos) | el comprador, a la plataforma |
| El costo de la compra al proveedor de productos | Merkaly, de su parte del cobro |
| La [comisión de Merkaly](/glosario/commission) | la tienda, al liberar. Fórmula por definir (hoy 0). Se devuelve si hay reembolso |
| La [tarifa del proveedor de pagos](/glosario/provider-fee) | el proveedor la descuenta de cada cobro. Si el cobro se reembolsa, la paga quien canceló ([decisión](/pagos/decisiones/quien-cancela-paga-las-tarifas)). Si en una venta normal se le suma al comprador: por definir |
| Un reembolso | la plataforma. Primero recupera lo liberado revirtiendo la liberación y después reembolsa; lo que no recupera lo absorbe y es deuda de la tienda |
| Un contracargo | la plataforma. Es deuda de la tienda solo si la disputa se pierde |

## Cuándo recibe la tienda su dinero

| Momento | Qué pasa |
| --- | --- |
| El comprador paga | El dinero entra a la cuenta de la plataforma y en el momento la ganancia de la tienda se libera a su cuenta de pago, menos la comisión. Una liberación por pago. Con Pix o boleto se completa cuando el dinero del cobro está disponible. |
| Hasta 30 días después | La ganancia queda retenida en la cuenta de pago de la tienda. Luego el proveedor la transfiere sola a la cuenta bancaria registrada, en una transferencia automática diaria. La tienda no la pide. |

La ganancia de cada línea se calcula en el checkout (precio de venta menos costo del proveedor) y se guarda en el pago ([split](/glosario/split)). Mira los recorridos en [Liberar la ganancia de un pago](/flujos/liberar-ganancia) y [Transferencia automática al banco](/flujos/transferencia-al-banco).

## El saldo de la tienda

El admin no muestra un monto "retirable". Muestra estas cifras del [saldo de la tienda](/glosario/store-balance), que el api calcula con sus propios registros, sin preguntarle al proveedor:

| Cifra | Qué es |
| --- | --- |
| Liberado (`released`) | La ganancia liberada hasta ahora a la cuenta de la tienda, menos lo revertido |
| Transferido (`transferred`) | La suma de las transferencias al banco pagadas |
| En tránsito (`inTransit`) | Las transferencias anunciadas que todavía no llegaron al banco |
| En la cuenta (`inAccount`) | Liberado menos transferido menos en tránsito, nunca menos de 0: lo que el proveedor todavía tiene antes de mandarlo |
| Retenido (`retained`) | La ganancia de ventas pagadas que todavía no se entregaron |
| Deudas (`debts`) | Lo que todavía se debe de las deudas abiertas (lo cobrado ya salió de lo liberado) |

Cada transferencia tiene su [estado](/ciclos/withdrawal-status) y aparece en los movimientos cuando el api la anota.

## Reembolsos y deudas

La plataforma devuelve el dinero al comprador en el momento cuando se cancela una venta antes de pagarle al proveedor de productos. Después de la entrega el comprador no pide el reembolso en el store: contacta a la tienda y el caso se atiende a mano ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)). La solicitud que aprueba el comerciante cuando el proveedor ya le devolvió el dinero a Merkaly está en pausa ([decisión](/pedidos/decisiones/reembolso-con-aprobacion)).

| Caso | Qué pasa con la tienda |
| --- | --- |
| La ganancia todavía no se liberó (la liberación falló) | Nada: el dinero estaba en la plataforma. |
| La ganancia sigue en su cuenta (dentro de los 30 días) | Se recupera revirtiendo la liberación, antes de reembolsar. |
| La ganancia ya se transfirió a su banco | Igual se reembolsa: la plataforma absorbe lo que no se recupera y queda como deuda. |
| Las tarifas del proveedor de pagos de una venta cancelada (la del cobro y la del reembolso) | Las paga quien canceló: deuda de la tienda si cancela el comerciante o el vendedor del proveedor; descontadas del reembolso si cancela el comprador; Merkaly si la causa es de la plataforma ([decisión](/pagos/decisiones/quien-cancela-paga-las-tarifas)). |
| Arrepentimiento dentro de los 7 días de la entrega | Se atiende a mano: el comprador contacta a la tienda ([decisión](/pedidos/decisiones/reembolso-tras-la-entrega-a-mano)). La solicitud con aprobación, en la que el costo del proveedor ya no es deuda de la tienda, está en pausa ([decisión](/pedidos/decisiones/reembolso-con-aprobacion)). |
| Contracargo perdido | Deuda de la tienda: las tarifas del cobro y de la disputa, las compras pagadas al proveedor y lo liberado que no se recuperó; nunca la comisión de Merkaly ([decisión](/pagos/decisiones/deuda-del-contracargo-perdido)). Un contracargo abierto o ganado no le cuesta nada. |
| Reembolso de un boleto | El proveedor no puede reembolsarlo. El proceso está por definir. |

La deuda se cobra de la cuenta de la tienda: Merkaly revierte sus transferencias, la más vieja primero, hasta lo que se debe. Si la cuenta no alcanza, toma lo que hay y el resto sigue abierto hasta la próxima liberación. No bloquea nada: la tienda sigue vendiendo ([decisión](/pagos/decisiones/deudas-se-cobran-de-la-cuenta)).

## Métodos de pago

| Método | Cómo se confirma | Reembolso |
| --- | --- | --- |
| [Tarjeta](/glosario/charge-method-card) | En el navegador del comprador, en una sola cuota | Por el proveedor, en el momento |
| [Boleto](/glosario/charge-method-boleto) | En hasta 3 días hábiles | No se puede por el proveedor. Por definir, cuando llegue el primer pedido |
| [Pix](/glosario/charge-method-pix) | En el momento, con el QR o el código copia y pega. Vence a las 4 horas | Por definir: todavía no se probó un reembolso de Pix |

## La cuenta de pago de la tienda

El comerciante la registra en el admin, en un formulario propio de Merkaly que pide solo lo que falta: el tipo de titular (persona o empresa); en un solo paso sus datos (o los de la empresa y su representante), la facturación mensual estimada y la cuenta bancaria; los documentos si el proveedor los pide y la aceptación de los términos. La prueba de vida (selfie y documento) la toma una página segura alojada por el proveedor, en la misma pestaña, que no se puede reemplazar; al terminar se vuelve al registro. Merkaly pasa esos datos al proveedor sin guardarlos. No hay registro alternativo del proveedor: el formulario es el único camino. Ver [Cuenta de pago de la tienda](/ciclos/payment-account) y el flujo [Abrir la cuenta de pago de la tienda](/flujos/abrir-cuenta-pago).

| Estado | Qué significa |
| --- | --- |
| `PENDING` | Abierta, con requisitos pendientes |
| `ACTIVE` | Recibe liberaciones y sus transferencias al banco salen |
| `RESTRICTED_SOON` | Todavía funciona, pero tiene algo pendiente con fecha límite: si no se completa a tiempo, pasa a `RESTRICTED` |
| `RESTRICTED` | Puede solo una de las dos cosas, o el proveedor la tiene retenida |
| `REJECTED` | El proveedor la rechazó |

Junto al estado viaja la lista de requisitos pendientes: qué falta (un dato del titular, la prueba de vida, un documento, la cuenta bancaria, la aceptación) y con qué urgencia, y la fecha límite (`deadline`) del más urgente. El admin la muestra y ofrece continuar el registro en el formulario, que pide solo lo que falta.

## Lo que la tienda paga a Merkaly

Aparte de las ventas, la tienda paga su [plan](/glosario/store-plan) ([Planes](/tienda/planes), [decisión](/pagos/decisiones/planes-free-y-variable)):

- **Free**: la tienda no paga. El comprador paga una [tarifa de servicio](/glosario/service-fee) de R$ 1 por pedido, que va en el mismo cobro y se queda en la plataforma (nunca se libera a la tienda).

En toda tienda, con cualquier plan, el comprador paga además la [tarifa de procesamiento](/glosario/processing-fee) del método que elige: la comisión del proveedor de pagos no la pagan ni Merkaly ni la tienda. Las dos van en una sola línea [Fee](/glosario/fee) ([decisión](/pagos/decisiones/comprador-paga-la-fee)).

::content-flow{flow="comprador-paga-fee"}
::
- **Variable**: R$ 10 por [producto único vendido](/glosario/unique-product-sold) en el mes. Una [suscripción](/glosario/billing-subscription) del proveedor de pagos con un [medidor](/glosario/billing-meter) suma las unidades y la [factura del plan](/glosario/billing-invoice) se cobra sola a la [tarjeta guardada](/glosario/card-on-file) de la tienda. La cuenta de pago de la tienda es también el cliente que paga.

## Lo que ve Merkaly

El [cockpit financiero](/pagos/cockpit-financiero) del dashboard junta, para un período, el [volumen procesado](/glosario/processed-volume), la [receita Merkaly](/glosario/merkaly-revenue) (realizada, a realizar y perdida, más los planes), el [dinero en riesgo](/glosario/money-at-risk) y la caja de la cuenta de la plataforma.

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

- [La plataforma cobra y libera por paquete entregado](/pagos/decisiones/plataforma-cobra-y-libera) (el modelo vigente, con las transferencias al banco automáticas)
- [El proveedor no es una integración](/proveedores/decisiones/proveedor-no-es-integracion) (proveedor, gateway, integración y configuración)
- [Los compradores son clientes de Merkaly](/pagos/decisiones/compradores-clientes-de-merkaly) (un cliente por comprador en la cuenta de la plataforma)
- [Las cuentas de pago usan Accounts v2](/pagos/decisiones/cuentas-de-pago-accounts-v2) (la API de cuentas conectadas del proveedor y cómo se nombran)
- [payments no guarda estado](/pagos/decisiones/payments-sin-estado)
- [Un solo estado del cobro](/pagos/decisiones/un-solo-estado-del-cobro)
- [Un reembolso negado tiene su propio estado](/pagos/decisiones/reembolso-negado)
- [Planes Free y Variable, con tarifa de servicio](/pagos/decisiones/planes-free-y-variable) (lo que la tienda paga a Merkaly: suscripción con medidor y tarjeta guardada)
- [El comprador paga la tarifa de procesamiento, en una sola línea Fee](/pagos/decisiones/comprador-paga-la-fee) (la comisión del proveedor de pagos, por método)
- [La ganancia de la tienda sale al pagar y espera 30 días en su cuenta](/pagos/decisiones/ganancia-al-pagar) (la liberación al pagar y la reversa antes del reembolso)
- [El plan y el modo de la tienda viven en el directorio](/pagos/decisiones/plan-y-modo-en-el-directorio)
- [El medidor del plan solo recibe uso si los entornos coinciden](/pagos/decisiones/medidor-con-entornos-iguales)
- [La receita transaccional se realiza a los 7 días de la entrega](/pagos/decisiones/receita-realizada-a-los-7-dias) (propuesta, el cockpit financiero del dashboard)
- [Un cobro que llega disputado retiene la venta](/pagos/decisiones/cobro-disputado-retiene-la-venta) (el contracargo antes de confirmar el pago)
- [Un cobro reembolsado antes de confirmar el pago cancela la venta](/pagos/decisiones/cobro-reembolsado-cancela-la-venta) (el reembolso en el proveedor antes de confirmar el pago)
- [Toda operación se hace en Merkaly](/plataforma/decisiones/operaciones-solo-en-merkaly) (un reembolso en el panel de Stripe no se aplica a la venta)
- [Los intentos de pago fallidos quedan en el historial de la venta](/pagos/decisiones/intentos-fallidos-en-el-historial) (la tarjeta rechazada o la autenticación fallida, sin datos de la tarjeta)
- [La deuda de un contracargo perdido es lo que la plataforma perdió de verdad](/pagos/decisiones/deuda-del-contracargo-perdido) (tarifas, compras pagadas y lo liberado no recuperado; nunca la comisión)
- [Un reconciliador recupera los avisos perdidos](/pagos/decisiones/reconciliador) (cada 30 minutos, solo con RECONCILER_ENABLED=true)
- [Las deudas de la tienda se cobran de su cuenta](/pagos/decisiones/deudas-se-cobran-de-la-cuenta) (revirtiendo sus transferencias; lo que no alcanza sigue abierto)
- [Quien cancela paga las tarifas de una venta cancelada](/pagos/decisiones/quien-cancela-paga-las-tarifas) (comprador: descontadas del reembolso; tienda; o Merkaly)

Reemplazadas, se conservan como historia:

- [Un mensaje por proveedor de pagos](/pagos/decisiones/un-mensaje-por-proveedor)
- [Cobrar en la cuenta de Merkaly con split del 100 %](/pagos/decisiones/cobro-en-cuenta-merkaly)
- [Retiros solo manuales](/pagos/decisiones/retiros-manuales)
- [Merkaly presta lo que falta de un reembolso](/pagos/decisiones/merkaly-presta-reembolsos)
- [El split manda a la tienda solo su lucro](/pagos/decisiones/split-solo-el-lucro)
- [Quién absorbe la tarifa del Pix en un reembolso](/pagos/decisiones/tarifa-en-reembolsos)
- [El plan actual de la tienda vive en Auth0](/pagos/decisiones/plan-en-auth0)

## Por definir

- La fórmula de la comisión de Merkaly.
- El proceso para reembolsar un boleto, y confirmar que un Pix se reembolsa por el proveedor.
- Si la tarifa del proveedor de pagos se le suma al comprador en el checkout.
- La validación del modelo con el abogado y con el contador.
- Tres preguntas abiertas con Stripe: usar el saldo antes de los 30 días, emisión de tarjetas en Brasil y el plazo máximo de retención.

## En el código

| Dónde | Qué hay |
| --- | --- |
| [Contrato de payments](/tecnico/payments/contract) | El contrato entre el api y payments: rutas HTTP, eventos y errores |
| [Eventos de Stripe](/tecnico/webhooks/stripe) | Cómo entran los avisos del proveedor por webhooks |
| [api.merkaly.io `src/tenant/settings`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/settings) | Archivos `gateway.*`: la cuenta de pago de la tienda y el cliente HTTP de payments |
| [api.merkaly.io `src/application/dashboard`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/application/dashboard) | Los reportes del dashboard, entre ellos el cockpit financiero |
| [api.merkaly.io `src/tenant/finance`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/finance) | Registros: pagos, reembolsos, transferencias al banco, contracargos y deudas (en migración) |

## Glosario

::content-glossary{domain="pagos"}
::
