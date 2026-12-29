---
title: signals.merkaly.io
description: El servicio que envía los correos y los WhatsApp que piden los demás servicios por RabbitMQ.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

signals envía los mensajes que otros servicios de Merkaly le piden por RabbitMQ. No tiene lógica de negocio ni base de datos: toma un comando de su cola y entrega el mensaje al proveedor. Está en producción en Railway con Resend, y envía correo (el api le pide los del pedido al comprador) y WhatsApp (el aviso de venta pagada al comerciante, por la API de Meta), cada canal con su cola; SMS tendrá la suya cuando haya proveedor. Código: [merkaly-io/signals.merkaly.io](https://github.com/merkaly-io/signals.merkaly.io).

- [Email channel: the email.send command](/tecnico/signals/email-channel)
- [WhatsApp channel: the whatsapp.send command](/tecnico/signals/whatsapp-channel)
- [Setup: running locally, environment and release](/tecnico/signals/setup)
