---
title: Tienda
description: 'La organización como tienda: su configuración, su perfil, su dominio y sus apps.'
navigation:
  title: Resumen
  icon: i-lucide-layers
---

## Qué es

La [organización](/glosario/organization) vista como tienda.

- Cada tienda tiene su propia base de datos y su [configuración](/glosario/organization-settings): perfil, marca, contacto, mercado y numeración.
- El comerciante elige su [apariencia](/glosario/store-appearance) desde el admin: color secundario, encabezado, productos, categorías e idioma inicial.
- Se ve en `<nombre>.merkaly.store` (o un dominio propio). El host dice qué tienda es; nunca el cliente.
- Vende en un solo [mercado](/glosario/market) (hoy Brasil, BRL, pt).
- Está lista para vender cuando tiene productos activos y puede cotizar ([readiness](/glosario/store-readiness)). Merkaly cobra por ella y le paga su ganancia el día 1 de cada mes: ver [Pagos](/pagos). La cuenta de pago deja de hacer falta con la [decisión del 2026-12-23](/pagos/decisiones/merkaly-cobra-y-paga-cada-mes), todavía sin publicar.
- Merkaly se queda con una parte de su ganancia según el plan: el 20 % en Free, o los primeros R$ 10 de cada producto en el mes en Variable ([Planes](/tienda/planes)).

## Las apps

| App | Para quién | Qué hace |
| --- | --- | --- |
| www.merkaly.io | cualquiera | Sitio de Merkaly y registro de tiendas (`/create`) |
| admin.merkaly.io | miembros de la tienda | Catálogo, ventas, compras, finanzas, configuración, equipo e integraciones |
| `<nombre>.merkaly.store` | compradores | La tienda: catálogo, carrito, checkout y pedidos |
| dashboard.merkaly.io | staff de Merkaly | Vista de solo lectura sobre todas las tiendas (pagos, caja, clientes) |

Quién entra a cada una está en [Identidad](/identidad).

## Lista para vender

| Pieza | De dónde sale |
| --- | --- |
| productos | cantidad de productos activos |
| proveedor | alguna cuenta del [pool de cuentas](/glosario/account-pool) de Merkaly puede cotizar; el pool lo gestiona Merkaly desde el dashboard |
| lista | productos > 0 y proveedor |

Todo sale de datos guardados, sin llamar a ningún proveedor. Si no puede cotizar, el store muestra el checkout como no disponible, sin decir por qué.

## Entidades

Toca una entidad para ver sus campos clave y con qué se relaciona. Las punteadas son de otro dominio.

::content-entity-map{domain="tienda"}
::

## Flujos

::content-flow-list{domain="tienda"}
::

::content-flow{flow="preparar-tienda"}
::

## Decisiones

Las decisiones que tocan a la tienda viven en su dominio: [Cambiar el subdominio no redirige](/identidad/decisiones/subdominio-sin-redireccion), [Auth0 manda en la identidad de la tienda](/identidad/decisiones/auth0-fuente-de-verdad) y [Un solo mercado por tienda](/proveedores/decisiones/mercado-unico).

## En el código

| Dónde | Qué hay |
| --- | --- |
| [api.merkaly.io `src/tenant/settings`](https://github.com/merkaly-io/api.merkaly.io/tree/master/src/tenant/settings) | Configuración de cada tienda, perfil, marca y subdominio |
| [Tenants](/tecnico/api/architecture/tenants) | Cómo el host se convierte en la tienda |
| [Applications](/tecnico/api/architecture/applications) | Dónde vive cada ruta según quién la llama |
| [admin.merkaly.io](https://github.com/merkaly-io/admin.merkaly.io) | El panel de la tienda |
| [store.merkaly.io](https://github.com/merkaly-io/store.merkaly.io) | La tienda del comprador |
| [dashboard.merkaly.io](https://github.com/merkaly-io/dashboard.merkaly.io) | El panel interno de Merkaly |
| [www.merkaly.io](https://github.com/merkaly-io/www.merkaly.io) | El sitio y el registro |

## Glosario

::content-glossary{domain="tienda"}
::
