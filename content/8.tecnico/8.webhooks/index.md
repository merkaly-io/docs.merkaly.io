---
title: webhooks.merkaly.io
description: La puerta de entrada de los proveedores externos y lo que entrega a cada servicio.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

La única puerta de entrada de los proveedores externos (AliExpress, Asaas y Auth0): verifica cada llamada, normaliza lo mínimo y la entrega por RabbitMQ al servicio dueño del dominio. No tiene lógica de negocio ni base de datos. Código: [merkaly-io/webhooks.merkaly.io](https://github.com/merkaly-io/webhooks.merkaly.io). En el README del repo quedan la estructura de carpetas, cómo correrlo y sus variables de entorno.

- [Gateway: flow, routing, logs and adding a provider](/tecnico/webhooks/gateway)
- [AliExpress message push (`POST /aliexpress`)](/tecnico/webhooks/aliexpress)
- [Auth0 Event Streams and signup (`POST /auth0`)](/tecnico/webhooks/auth0)
- [Asaas webhooks and withdrawal validation (`POST /asaas`)](/tecnico/webhooks/asaas)
