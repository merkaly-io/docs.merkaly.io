---
title: api.merkaly.io
description: Arquitectura y convenciones del api.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

El api guarda todos los registros y aplica las reglas de negocio. Código: [merkaly-io/api.merkaly.io](https://github.com/merkaly-io/api.merkaly.io). Los README de carpeta (`src/tenant/**/README.md`, `src/infrastructure/README.md`) siguen en el repo, junto al código.

Los datos viven en dos capas, en la misma instancia de Mongo: `src/tenant` es la base de cada organización (cuenta, catálogo, pedidos, finanzas, configuración de la tienda y demás) y `src/platform` (próxima, aún no existe) será la base global `platform`, con los datos de Merkaly. `src/platform` nunca importa de `src/tenant`. Detalle en [Business domain boundaries](/tecnico/api/architecture/domains#data-layers).

## Arquitectura

- [Applications and routing](/tecnico/api/architecture/applications)
- [Business domain boundaries](/tecnico/api/architecture/domains)
- [Tenants: store host -> Auth0 organization](/tecnico/api/architecture/tenants)
- [Order lifecycle: finance, order and logistics](/tecnico/api/architecture/order-lifecycle)
- [Billing: plans, commission and store payments](/tecnico/api/architecture/billing)

## Convenciones

- [Layers and file roles](/tecnico/api/conventions/layers)
- [Cross-collection access](/tecnico/api/conventions/cross-collection-access)
- [Search queries](/tecnico/api/conventions/search-queries)
- [Money convention: integer cents](/tecnico/api/conventions/money)
- [Async errors convention](/tecnico/api/conventions/async-errors)
- [Rate limiting](/tecnico/api/conventions/rate-limiting)
- [Clients: which Auth0 app calls the api](/tecnico/api/conventions/clients)
- [Flows: execute y helpers](/tecnico/api/conventions/flows)

## Conexiones

Las conexiones del api se configuran con una URL cada una. En Railway, las que apuntan a otro servicio del proyecto son [variables referenciadas](https://docs.railway.com/guides/variables#referencing-another-services-variable): si el servicio cambia de dominio o de puerto, el api lo toma en su próximo deploy.

| Variable | Railway | Local |
| --- | --- | --- |
| `MONGO_URL` | La cadena completa de Atlas (`mongodb+srv://<user>:<password>@<host>/?retryWrites=true&w=majority`, contraseña codificada). Reemplaza a `MONGO_DSN` y `MONGO_*` (2026-12-03) | La misma forma, con una base propia. Nunca la de producción |
| `RABBITMQ_URL` | `${{RabbitMQ.RABBITMQ_PRIVATE_URL}}/production` | El proxy TCP público con `/development` ([vhosts](/plataforma/mensajeria#entornos-un-vhost-por-entorno)) |
| `PROVIDERS_URL` | `http://${{"providers.merkaly.io".RAILWAY_PRIVATE_DOMAIN}}:${{"providers.merkaly.io".PORT}}` | `http://localhost:6511` |
| `PAYMENTS_URL` | `http://${{"payments.merkaly.io".RAILWAY_PRIVATE_DOMAIN}}:${{"payments.merkaly.io".PORT}}` | `http://localhost:6510` |

Los nombres de nuestros servicios llevan puntos: la referencia necesita el nombre entre comillas, si no Railway la resuelve vacía (`http://:`). La red privada va por `http`, sin TLS.

## Pago mensual a las tiendas

| Variable | Valor |
| --- | --- |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Cuenta y credenciales de R2, para las imágenes y los comprobantes. Obligatorias en todos los entornos, también en local. Sin ellas, los comprobantes y las imágenes responden `503`: nada se guarda en el disco |
| `R2_BUCKET` | Bucket de las imágenes y los comprobantes (por defecto `assets`) |
| `R2_PUBLIC_URL` | Dominio público del bucket, para los enlaces de las imágenes. Sin ella, la subida de imágenes también responde `503` |
| `STORE_WITHDRAWALS_DISABLED` | Opcional. Con `true`, el cálculo automático del día 1 se apaga; el dashboard lo puede calcular a mano |

La colección `plans` de la base de la plataforma necesita sus dos documentos antes del deploy: ver [Billing](/tecnico/api/architecture/billing).

## PostHog

El inicio del admin muestra las visitas de la tienda (`GET /admin/analytics/traffic`). El api las lee en la [Query API](https://posthog.com/docs/api/queries) de PostHog con HogQL, sobre el proyecto del store (id 715159, fijo en `AppConfig.POSTHOG`), filtradas por `organization_id` y sin el staff (`internal`). La respuesta queda 15 minutos en memoria por tienda y rango. Sin la key, o si PostHog falla, ese endpoint responde 503 y el resto del inicio funciona.

| Variable | Valor |
| --- | --- |
| `POSTHOG_PERSONAL_API_KEY` | Personal API key con el permiso Query Read, limitada al proyecto del store |
| `POSTHOG_HOST` | Opcional, por defecto `https://us.posthog.com` |

El api también envía un evento al proyecto del admin: `product_imported`, cuando el producto importado ya se creó. Va con el id de Auth0 de quien pidió la importación y su organización, sin email ni nombre. Si PostHog falla, la importación sigue y el fallo queda en el log. Todos los eventos: [Product events](/tecnico/nuxt/events).

| Variable | Valor |
| --- | --- |
| `POSTHOG_ADMIN_KEY` | Opcional. Project API key (`phc_...`) del proyecto del admin, la misma de su `POSTHOG_KEY`. Sin ella no se envía nada |
