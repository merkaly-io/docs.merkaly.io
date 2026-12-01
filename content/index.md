---
title: Merkaly Docs
description: Cómo funciona Merkaly, explicado como un diccionario. Busca un término, mira un flujo en movimiento o recorre un ciclo de vida.
navigation: false
---

::u-page-hero
---
title: Cómo funciona Merkaly
description: Un diccionario visual de Merkaly. Cada término tiene su ficha, cada recorrido se reproduce paso a paso y cada estado muestra a dónde puede ir. Todo sale de archivos de datos, así que siempre coincide con el sistema.
links:
  - label: Abrir el glosario
    to: /glosario
    icon: i-lucide-book-open
    size: xl
  - label: Ver los dominios
    to: /identidad
    icon: i-lucide-workflow
    size: xl
    color: neutral
    variant: subtle
  - label: Cómo leer esta documentación
    to: /como-leer
    icon: i-lucide-compass
    size: xl
    color: neutral
    variant: ghost
---
::

::u-page-section
---
title: Por dominio
description: Cada dominio es una capa con la misma forma. Qué es, sus entidades y cómo se relacionan, sus ciclos de vida, sus flujos animados, sus decisiones y dónde vive en el código.
---

  :::u-page-grid
    ::::u-page-card
    ---
    title: Identidad
    description: Usuarios, organizaciones, membresías, roles y sesión.
    icon: i-lucide-fingerprint
    to: /identidad
    ---
    ::::

    ::::u-page-card
    ---
    title: Tienda
    description: "La organización como tienda: configuración, dominio y apps."
    icon: i-lucide-store
    to: /tienda
    ---
    ::::

    ::::u-page-card
    ---
    title: Catálogo
    description: Productos, variantes, categorías y marcas.
    icon: i-lucide-package
    to: /catalogo
    ---
    ::::

    ::::u-page-card
    ---
    title: Pedidos
    description: Ventas al comprador, compras al proveedor y envíos.
    icon: i-lucide-shopping-bag
    to: /pedidos
    ---
    ::::

    ::::u-page-card
    ---
    title: Pagos
    description: Cobros, reembolsos, transferencias al banco y la cuenta de pago de la tienda.
    icon: i-lucide-wallet
    to: /pagos
    ---
    ::::

    ::::u-page-card
    ---
    title: Proveedores
    description: La conexión con el proveedor de productos.
    icon: i-lucide-truck
    to: /proveedores
    ---
    ::::

    ::::u-page-card
    ---
    title: Plataforma
    description: Servicios, mensajería entre ellos y reintentos.
    icon: i-lucide-boxes
    to: /plataforma
    ---
    ::::
  :::
::

::u-page-section
---
title: Referencia
description: Todo junto, sin importar el dominio. Desde cualquier ficha llegas al resto.
class: mk-accent
---

  :::u-page-grid
    ::::u-page-card
    ---
    title: Glosario
    description: ¿Qué es payment.charge.paid? Una ficha por término, con su dominio, su dueño, sus relaciones y dónde aparece.
    icon: i-lucide-book-open
    to: /glosario
    ---
    ::::

    ::::u-page-card
    ---
    title: Flujos
    description: Cada flujo se reproduce paso a paso, con el mensaje viajando entre las piezas.
    icon: i-lucide-workflow
    to: /flujos
    ---
    ::::

    ::::u-page-card
    ---
    title: Ciclos de vida
    description: Máquinas de estado interactivas, con quién dispara cada transición.
    icon: i-lucide-git-fork
    to: /ciclos
    ---
    ::::

    ::::u-page-card
    ---
    title: Decisiones
    description: Registros cortos y fechados de por qué el sistema es como es.
    icon: i-lucide-scale
    to: /decisiones
    ---
    ::::

    ::::u-page-card
    ---
    title: Para una IA
    description: Todo el contenido en texto plano. Usa llms.txt para el índice y llms-full.txt para todo.
    icon: i-lucide-bot
    to: /llms-full.txt
    target: _blank
    ---
    ::::
  :::
::
