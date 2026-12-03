---
title: providers.merkaly.io
description: Contract of the stateless service that talks to the goods providers (AliExpress).
navigation:
  title: Summary
  icon: i-lucide-layers
---

providers is the only service that talks to the goods providers Merkaly buys from: AliExpress today,
CJDropshipping later, plus a sandbox mode (`SANDBOX_MODE=true`) where the real provider answers everything
except creating orders, which are simulated. The contract belongs to Merkaly and
describes the business (products, quotes, import taxes, addresses, purchases, tracking and the
provider account connection); each provider adapts to it inside the service. It mirrors
[payments](/tecnico/payments): stateless, called by the api over HTTP, provider pushes translated
into events. It renews the provider tokens itself and hands the renewed connection back to the api
in each response. Code: [merkaly-io/providers.merkaly.io](https://github.com/merkaly-io/providers.merkaly.io)
(port `6511` locally).

Status: **migrating** (2026-12-02). The api moves every AliExpress call to the routes of this
contract in api.merkaly.io PR 1730; until it is deployed the api still calls AliExpress directly (see
[Deploy order](#deploy-order)). Business decision:
[Servicio de proveedores separado y sin estado](/proveedores/decisiones/servicio-de-proveedores).

- [Contract: api and providers (HTTP routes, statuses, events and errors)](/tecnico/providers/contract)
- [Setup: deployment, environment and structure](/tecnico/providers/setup)

## Deploy order

The migration ships in three deploys, in this order, so no provider call or push is ever left
without a receiver:

1. **providers** (this service), and `PROVIDERS_URL` set in the api variables (its private URL).
2. **api** ([api.merkaly.io PR 1730](https://github.com/merkaly-io/api.merkaly.io/pull/1730)): it calls
   providers over HTTP and consumes `merkaly.providers-orders` and `merkaly.providers-products`.
3. **webhooks** ([webhooks.merkaly.io PR 59](https://github.com/merkaly-io/webhooks.merkaly.io/pull/59)):
   it forwards the AliExpress pushes untranslated to `merkaly.providers-notifications`.

Then delete the queue `merkaly.api-provider` (with `merkaly.api-provider.retry` and
`merkaly.api-provider.dlq`) from the broker and remove `ALIEXPRESS_APP_SECRET` from the api variables
(the app secret lives only in providers).
