---
title: api.merkaly.io
description: Arquitectura y convenciones del api.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

El api guarda todos los registros y aplica las reglas de negocio. Código: [merkaly-io/api.merkaly.io](https://github.com/merkaly-io/api.merkaly.io). Los README de carpeta (`src/domain/tenant/**/README.md`, `src/infrastructure/README.md`) siguen en el repo, junto al código.

Los datos viven en una base PostgreSQL, en dos capas: `src/domain/tenant` tiene lo de cada tienda (cuenta, catálogo, pedidos, finanzas, configuración y demás), en el esquema `tenant`, donde cada fila lleva el `org_id` de su tienda y PostgreSQL no deja que una vea las de otra; `src/domain/platform` tiene los datos de Merkaly, en el esquema `platform`, que comparten todas. `src/domain/platform` nunca importa de `src/domain/tenant`. Detalle en [Business domain boundaries](/tecnico/api/architecture/domains#data-layers).

## Arquitectura

- [Applications and routing](/tecnico/api/architecture/applications)
- [Business domain boundaries](/tecnico/api/architecture/domains)
- [Tenants: store host -> Auth0 organization](/tecnico/api/architecture/tenants)
- [Order lifecycle: finance, order and logistics](/tecnico/api/architecture/order-lifecycle)
- [Billing: plans, commission and store payments](/tecnico/api/architecture/billing)

## Convenciones

- [Layers and file roles](/tecnico/api/conventions/layers)
- [Cross-table access](/tecnico/api/conventions/cross-collection-access)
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
| `POSTGRES_URL` | `${{Postgres.DATABASE_URL}}` con un rol propio del api que no sea superusuario: uno que lo sea se salta el aislamiento entre tiendas. Obligatoria | Una base propia (PostgreSQL 18). Las tablas se crean y se actualizan con `pnpm console postgres migrate`, que corre las mismas migraciones que el deploy. Nunca la de producción |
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

La tabla `platform.plans` necesita sus dos filas antes del deploy: ver [Billing](/tecnico/api/architecture/billing).

## PostHog

El inicio del admin muestra las visitas de la tienda (`GET /admin/analytics/traffic`). El api las lee en la [Query API](https://posthog.com/docs/api/queries) de PostHog con HogQL, sobre el proyecto del store (id 715159, fijo en `AppConfig.POSTHOG`), filtradas por `organization_id` y sin el staff (`internal`). La respuesta queda 15 minutos en memoria por tienda y rango. Sin la key, o si PostHog falla, ese endpoint responde 503 y el resto del inicio funciona.

El bloque "Lo que pasó en tu tienda" usa `GET /admin/analytics/activity`: personas en línea (últimos 5 minutos) y personas por paso en 7 días (entraron, vieron un producto, agregaron al carrito, llegaron al checkout, hicieron un pedido). Cada persona cuenta una vez por paso. El admin lo dibuja como un embudo, pero un paso puede tener más personas que el anterior: se puede agregar al carrito desde la tarjeta, sin abrir el producto.

El admin lo pide cada 30 segundos mientras la pestaña está visible. Por eso una sola consulta responde por todas las tiendas y cada una recibe solo sus números: así el [límite de PostHog](https://posthog.com/docs/api/queries) (2.400 consultas por hora en el proyecto) no depende de cuántos admins estén abiertos. Lo de personas en línea queda 30 segundos en memoria y el resto, 5 minutos. Ese guardado es de cada proceso: con más de una copia del api, cada una hace sus propias consultas. Responde 503 en los mismos casos.

La primera tarjeta del inicio usa `GET /admin/dashboard/month`: los pedidos del mes por el día en que se pagaron (hora de São Paulo), los del mes anterior completo, los compradores, cuántos de ellos repiten y el valor medio de un pedido. No cuentan los pedidos cancelados, reembolsados por completo ni perdidos en una disputa. Todo sale de los datos de la tienda menos la conversión, que divide los compradores entre los visitantes del mes de PostHog: una sola consulta para todas las tiendas, 5 minutos en memoria. La conversión es aproximada, porque la visita y el pago pueden caer en meses distintos. Sale en `null`, y el resto responde igual, cuando PostHog falla o tarda más de 3 segundos, cuando hay menos visitantes que compradores y en los meses que empiezan antes del 17/12/2026, porque las visitas de antes no dicen de qué tienda son. También trae lo ganado cada día (`profit`), contado el día en que llega el último paquete de la venta, y cuántas ventas entregadas quedan fuera por no tener costo todavía (`withoutCost`). Es la misma regla de `GET /admin/dashboard/period`.

Las cinco cajas de "Dónde están tus pedidos" usan `GET /admin/dashboard/pipeline`: cuántos pedidos hay en cada paso y hasta 3 productos distintos de los más recientes. `preparing` junta lo ya pedido al proveedor, esté pagado o no, y `delivered` cuenta solo los que terminaron de llegar este mes.

El avance de cada tienda en el dashboard (`GET /dashboard/stores/progress`) reutiliza los visitantes de 7 días y lee la última actividad de los comerciantes en el proyecto del admin (id 824794), también sin el staff y con una sola consulta para todas las tiendas, 5 minutos en memoria. El origen de cada tienda (red y campaña) sale del evento `store_created` del proyecto de www (id 707265). La primera visita de cada tienda sale del proyecto del store, sin el staff ni las páginas abiertas desde el admin o el dashboard. Si PostHog falla, esos datos salen en `null` y el resto responde.

El tráfico interno es el de quien abrió una tienda desde admin.merkaly.io o dashboard.merkaly.io: el comerciante, o la vista previa del editor. Esa persona no cuenta como visitante de esa tienda, tampoco si después vuelve directo. Se reconoce por la página de la que viene, así que quien solo escribe la dirección, o usa otro navegador, sí cuenta. Queda fuera de todas las lecturas del proyecto del store, menos de los pedidos: un pedido suyo es real. Por eso puede haber más compradores que personas en el checkout.

Crecimiento usa tres lecturas más, de 90 días como máximo. Las tres responden 503 cuando PostHog no contesta:

- `GET /dashboard/analytics/visits`: personas que entraron a www y, de ellas, las que vieron el formulario para crear una tienda, por red y campaña. El staff no cuenta como visita, pero sí entre los que empezaron si creó una tienda en el período.
- `GET /dashboard/analytics/buyers`: los compradores de todas las tiendas juntas, con los mismos pasos que ve cada comerciante en su admin, y de dónde vienen. Quien visita dos tiendas cuenta en las dos. El tráfico interno va aparte, en `internal`.
- `GET /dashboard/analytics/searches`: los 20 textos que más buscaron los comerciantes en el Marketplace, del proyecto del admin.

| Variable | Valor |
| --- | --- |
| `POSTHOG_PERSONAL_API_KEY` | Personal API key con el permiso Query Read, limitada a los proyectos del store, del admin y de www |
| `POSTHOG_HOST` | Opcional, por defecto `https://us.posthog.com` |
