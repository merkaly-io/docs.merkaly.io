import { defineNuxtConfig } from 'nuxt/config';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  extends: ['docus'], // Nuxt Content + Nuxt UI docs layer: navigation, search, llms.txt

  app: {
    head: {
      link: [{ href: 'https://cdn.merkaly.io/brand/favicon/apple-touch-icon.png', rel: 'apple-touch-icon' }], // favicon itself comes from app.config header.logo
    },
  },

  modules: ['@nuxt/eslint', '@vueuse/nuxt'],

  compatibilityDate: 'latest',

  devServer: {
    port: Number(process.env.PORT || 6505),
  },

  devtools: { enabled: false },

  docus: {
    assistant: { enabled: false }, // no AI assistant: explicit, so it does not depend on missing AI Gateway env vars
  },

  hooks: {
    'nitro:init': (nitro) => {
      nitro.hooks.hook('prerender:done', ({ failedRoutes }) => { // a page that answers 500 (broken data references) fails the build
        const broken = failedRoutes.filter(route => route.error?.statusCode === 500).map(route => route.route);

        if (broken.length) throw new Error(`Prerender failed with 500: ${broken.join(', ')}`);
      });
    },
  },

  fonts: {
    families: [{ global: true, name: 'Manrope', provider: 'google', weights: [600, 700, 800] }], // headings (brand sheet), self-hosted at build
  },

  llms: {
    description: 'Documentación de Merkaly: glosario, flujos, ciclos de vida, arquitectura y decisiones.',
    full: {
      description: 'Todo el contenido de la documentación de Merkaly en un solo archivo, para pasárselo a una IA.',
      title: 'Merkaly Docs',
    },
    title: 'Merkaly Docs',
  },

  mcp: { enabled: false }, // Docus MCP server: not needed, llms.txt covers AI access

  routeRules: {
    '/arquitectura/mensajeria': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } }, // old paths, before the domain layers
    '/arquitectura/reintentos': { redirect: { statusCode: 301, to: '/plataforma/reintentos' } },
    '/arquitectura/servicios': { redirect: { statusCode: 301, to: '/plataforma/servicios' } },
    '/flujos/registro-auth0': { redirect: { statusCode: 301, to: '/flujos/auth0-avisa-cambio' } }, // signup moved to www /create
    '/flujos/retirar-saldo': { redirect: { statusCode: 301, to: '/flujos/transferencia-al-banco' } }, // no on-demand withdrawal: transfers to the bank are automatic
    '/glosario/withdrawable-balance': { redirect: { statusCode: 301, to: '/glosario/store-balance' } },
    '/glosario/payment-payout-create': { redirect: { statusCode: 301, to: '/glosario/payment-payout-created' } },
    '/glosario/merkaly-payments-stripe': { redirect: { statusCode: 301, to: '/glosario/merkaly-payments-notifications' } }, // no queue or message names a provider
    '/glosario/payment-stripe-webhook-received': { redirect: { statusCode: 301, to: '/glosario/payment-notification-received' } },
    '/glosario/merkaly-payments-invokes': { redirect: { statusCode: 301, to: '/tecnico/payments/contract' } }, // the api calls payments over HTTP
    '/flujos/invoke-sin-respuesta': { redirect: { statusCode: 301, to: '/flujos/payments-sin-respuesta' } },
    '/decisiones/payments-sin-estado': { redirect: { statusCode: 301, to: '/pagos/decisiones/payments-sin-estado' } },
    '/decisiones/un-mensaje-por-proveedor': { redirect: { statusCode: 301, to: '/pagos/decisiones/un-mensaje-por-proveedor' } },
    '/decisiones/un-solo-estado-del-cobro': { redirect: { statusCode: 301, to: '/pagos/decisiones/un-solo-estado-del-cobro' } },
    '/decisiones/webhooks-puerta-sin-exchange': { redirect: { statusCode: 301, to: '/plataforma/decisiones/webhooks-puerta-sin-exchange' } },
    '/glosario/catalog-account': { redirect: { statusCode: 301, to: '/glosario/account-pool' } }, // pool of Merkaly accounts, no catalog account (2026-12-04)
    '/ciclos/supplier-connection': { redirect: { statusCode: 301, to: '/ciclos/supplier-account' } }, // no per-store connection readiness: pool account status
    '/**': {
      headers: {
        'referrer-policy': 'strict-origin-when-cross-origin',
        'strict-transport-security': 'max-age=31536000', // no includeSubDomains: covers only docs
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY', // nobody frames the docs
      },
    },
  },

  site: {
    name: 'Merkaly Docs',
    url: process.env.NUXT_SITE_URL || 'https://docs.merkaly.io',
  },

  vite: {
    server: {
      allowedHosts: ['docs.merkaly.test'],
    },
  },
});
