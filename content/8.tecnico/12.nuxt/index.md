---
title: '@merkaly-io/nuxt'
description: El módulo Nuxt que comparten admin, store, www y dashboard.
navigation:
  title: Resumen
  icon: i-lucide-layers
---

El módulo Nuxt de Merkaly: sesión con Auth0, proxy `/api` hacia el api, proxy `/phog` hacia PostHog, cabeceras de seguridad, consentimiento de cookies (LGPD) y componentes `MK*`. Lo usan admin, store, www y dashboard. Código: [merkaly-io/nuxt](https://github.com/merkaly-io/nuxt).

- [Security: headers, proxies and the Auth0 session](/tecnico/nuxt/security)
- [Cookie consent (LGPD): useConsent, MKConsentBanner and MKConsentModal](/tecnico/nuxt/consent)
- [Product events: v-event and useEvent](/tecnico/nuxt/events)
- [Frontend logs: useLogger](/tecnico/nuxt/logger)
