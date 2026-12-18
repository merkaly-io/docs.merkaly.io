---
title: Documentación técnica
description: Arquitectura, convenciones, setup, runbooks y contratos de cada repositorio de Merkaly.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

## Qué es

La parte técnica de Merkaly: cómo está escrito el código, no cómo funciona el negocio. Las reglas de negocio están en los dominios; aquí está lo que necesitas para trabajar en cada repositorio.

Cada repositorio conserva solo sus README de carpeta, junto al código que explican, y un enlace a esta sección. Todo lo demás (arquitectura, convenciones, setup, runbooks y contratos) vive aquí. Las páginas se mantienen en inglés, como el código.

## Repositorios

| Repositorio | Qué documenta |
| --- | --- |
| [api](/tecnico/api) | Arquitectura (aplicaciones, dominios, tenants, ciclo del pedido), convenciones, runbooks y datos de prueba. |
| [auth](/tecnico/auth) | Configuración del tenant de Auth0 y checklists de tenant y app nuevos. |
| [payments](/tecnico/payments) | Contrato entre api, webhooks y payments: rutas HTTP del api a payments y eventos por RabbitMQ. |
| [providers](/tecnico/providers) | Contrato entre api, webhooks y providers: rutas HTTP del api a providers, estados normalizados de la compra, eventos y errores. |
| [admin](/tecnico/admin) | El layout del admin y cómo se relacionan las páginas con él. |
| [dashboard](/tecnico/dashboard) | La convención de páginas del dashboard (la misma del admin). |
| [nest](/tecnico/nest) | Mensajería entre servicios con `@merkaly-io/nest` y la propuesta del paquete. |
| [nuxt](/tecnico/nuxt) | El módulo Nuxt de las apps: cabeceras de seguridad, proxys `/api` y `/phog` y la sesión de Auth0. |
| [www](/tecnico/www) | Convenciones de la landing (tema, locales, componentes) y el flujo técnico de la creación de tienda. |
| [signals](/tecnico/signals) | El comando `email.send`, sus colas y fallos, y el setup del servicio de correos. |
| [webhooks](/tecnico/webhooks) | El gateway de proveedores: flujo, ruteo, logs y el contrato de AliExpress, Auth0 y Stripe. |
| [mcp](/tecnico/mcp) | El servidor MCP: tools para un LLM sobre el api, con OAuth de Auth0 y el token del usuario. |

## Releases

- **Apps** (api, payments, webhooks, signals, admin, dashboard, store, www y docs): salen por tag. Empujar un tag `v*` corre `.github/workflows/release.yml`, que despliega el servicio en Railway (`merkaly-io/actions/deploy`) y después crea el GitHub Release. No hay commit de versión: la versión sale del tag.
- **Paquetes** (`@merkaly-io/nuxt` y `@merkaly-io/nest`): también salen por tag `v*`. El mismo workflow compila, verifica que la versión coincida con el tag, publica en GitHub Packages (`merkaly-io/actions/publish`) y crea el GitHub Release.
- **`@merkaly-io/api`** se publica desde `package/` de api.merkaly.io, con el mismo tag del api: `release.yml` despliega el api y publica el paquete con esa versión en paralelo, y crea el GitHub Release cuando terminan los dos. Un cambio de contrato va en el mismo PR que el cambio del api (`package/manifest.json`).
- **`@merkaly-io/payments` y `@merkaly-io/providers`** se publican igual, desde `package/` de cada servicio y con su tag: compilan la parte pública de `src/contract/` (`index.ts`: types, eventos y errores, nunca los ports) para que el api la use en vez de copiarla.
- **Registry:** todos los paquetes viven en GitHub Packages (`npm.pkg.github.com`, scope `@merkaly-io`), privados de la org. Se publican con el `GITHUB_TOKEN` del job que publica (`packages: write`). Para instalarlos, cada repo mapea el scope en su `.npmrc` (`@merkaly-io:registry=https://npm.pkg.github.com` y el token desde `NODE_AUTH_TOKEN`); el token, con `read:packages`, está en el secreto de org `PACKAGES_TOKEN` (Actions y Dependabot), en la variable `NODE_AUTH_TOKEN` de cada servicio de Railway y en el entorno de cada máquina de desarrollo. Los `@merkaly/*` de npm quedan deprecados.
- **auth.merkaly.io** también sale por tag `v*`: `release.yml` compila, valida y aplica toda la configuración del tenant de Auth0 (template, theme, branding, prompts y Actions), guarda el snapshot para rollback como artifact y crea el GitHub Release. `pnpm run deploy` sin `--execute` muestra el plan en local (ver [Auth0 tenant setup](/tecnico/auth/tenant-setup)).
- Nadie empuja a master: todo entra por PR, y cada PR corre `.github/workflows/pull_request.yml`.
