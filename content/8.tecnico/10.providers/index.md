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

Business decision:
[Servicio de proveedores separado y sin estado](/proveedores/decisiones/servicio-de-proveedores).

- [Contract: api and providers (HTTP routes, statuses, events and errors)](/tecnico/providers/contract)
- [Setup: deployment, environment and structure](/tecnico/providers/setup)
