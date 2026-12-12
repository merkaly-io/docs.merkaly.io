---
title: payments.merkaly.io
description: Contrato del servicio que habla con el proveedor de pagos.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

payments es el único servicio que habla con el proveedor de pagos. El contrato es de Merkaly y describe el negocio (cobros, reembolsos, liberaciones, disputas, cuentas de tienda, transferencias al banco y saldo); el proveedor se adapta a él dentro del servicio. Código: [merkaly-io/payments.merkaly.io](https://github.com/merkaly-io/payments.merkaly.io).

- [Contrato: api y payments (rutas HTTP, eventos y errores)](/tecnico/payments/contract)
- [Runbook: Stripe en modo real (checklist del paso de prueba a real)](/tecnico/payments/go-live)
- [Runbook: destinos de webhooks de Stripe (script para crearlos y guardar sus secretos)](/tecnico/payments/stripe-webhooks)
