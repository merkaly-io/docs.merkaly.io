---
title: signals.merkaly.io
description: El servicio que envía los correos que piden los demás servicios por RabbitMQ.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

signals envía los mensajes que otros servicios de Merkaly le piden por RabbitMQ. No tiene lógica de negocio ni base de datos: toma un comando de su cola y entrega el mensaje al proveedor. Está en producción en Railway con Resend, y hoy solo envía correo (el api le pide el correo de pedido creado al comprador); SMS y WhatsApp tendrán su propia cola cuando haya proveedor. Código: [merkaly-io/signals.merkaly.io](https://github.com/merkaly-io/signals.merkaly.io).

- [Email channel: the email.send command](/tecnico/signals/email-channel)
- [Setup: running locally, environment and release](/tecnico/signals/setup)
