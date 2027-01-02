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

  compatibilityDate: '2026-11-29',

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

        if (broken.length) {
          throw new Error(`Prerender failed with 500: ${broken.join(', ')}`);
        }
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
    '/flujos/retirar-saldo': { redirect: { statusCode: 301, to: '/flujos/pago-al-comerciante' } }, // Merkaly pays each store once a month
    '/flujos/transferencia-al-banco': { redirect: { statusCode: 301, to: '/flujos/pago-al-comerciante' } },
    '/flujos/liberar-ganancia': { redirect: { statusCode: 301, to: '/flujos/pago-al-comerciante' } }, // nothing moves per sale (2026-12-23)
    '/glosario/release': { redirect: { statusCode: 301, to: '/glosario/withdrawal' } },
    '/glosario/merkaly-api-billing': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } }, // queues and event with no consumer (2026-12-23)
    '/glosario/merkaly-payments-accounts': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } },
    '/glosario/merkaly-payments-billing': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } },
    '/glosario/merkaly-payments-payouts': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } },
    '/glosario/order-sale-completed': { redirect: { statusCode: 301, to: '/glosario/sale-status-completed' } },
    '/glosario/withdrawable-balance': { redirect: { statusCode: 301, to: '/glosario/store-balance' } },
    '/glosario/payment-payout-create': { redirect: { statusCode: 301, to: '/glosario/platform-payout' } },
    '/glosario/merkaly-payments-stripe': { redirect: { statusCode: 301, to: '/glosario/merkaly-payments-notifications' } }, // no queue or message names a provider
    '/glosario/payment-stripe-webhook-received': { redirect: { statusCode: 301, to: '/glosario/payment-notification-received' } },
    '/glosario/merkaly-payments-invokes': { redirect: { statusCode: 301, to: '/tecnico/payments/contract' } }, // the api calls payments over HTTP
    '/flujos/invoke-sin-respuesta': { redirect: { statusCode: 301, to: '/flujos/payments-sin-respuesta' } },
    '/decisiones/payments-sin-estado': { redirect: { statusCode: 301, to: '/pagos/decisiones/payments-sin-estado' } },
    '/decisiones/un-mensaje-por-proveedor': { redirect: { statusCode: 301, to: '/plataforma/decisiones/webhooks-puerta-sin-exchange' } },
    '/decisiones/un-solo-estado-del-cobro': { redirect: { statusCode: 301, to: '/pagos/decisiones/un-solo-estado-del-cobro' } },
    '/decisiones/webhooks-puerta-sin-exchange': { redirect: { statusCode: 301, to: '/plataforma/decisiones/webhooks-puerta-sin-exchange' } },
    '/glosario/catalog-account': { redirect: { statusCode: 301, to: '/glosario/account-pool' } }, // pool of Merkaly accounts, no catalog account (2026-12-04)
    '/ciclos/supplier-connection': { redirect: { statusCode: 301, to: '/ciclos/supplier-account' } }, // no per-store connection readiness: pool account status
    '/glosario/merkaly-api-identity': { redirect: { statusCode: 301, to: '/glosario/merkaly-auth-identity' } }, // one queue per topic, named by the owner of the messages
    '/glosario/merkaly-api-payments': { redirect: { statusCode: 301, to: '/glosario/merkaly-payments-charges' } },
    '/glosario/merkaly-api-provider': { redirect: { statusCode: 301, to: '/glosario/merkaly-providers-orders' } },
    '/glosario/merkaly-api-invokes': { redirect: { statusCode: 301, to: '/tecnico/payments/contract' } }, // no invokes: HTTP to payments
    '/glosario/brand': { redirect: { statusCode: 301, to: '/catalogo/decisiones/sin-marcas' } }, // no product brands
    '/glosario/charge-reference': { redirect: { statusCode: 301, to: '/tecnico/payments/contract' } }, // the api idempotencyKey
    '/glosario/payment-account-session-create': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } }, // no store account registration
    '/glosario/payment-account-verification-create': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/glosario/provider-order-index': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pedido-por-la-compra' } }, // provider orders found by their purchase
    '/glosario/provider-order-charge-key': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pedido-por-la-compra' } },
    '/proveedores/decisiones/pedido-por-la-cobranza': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pedido-por-la-compra' } },
    '/flujos/importar-pedido-externo': { redirect: { statusCode: 301, to: '/pedidos/decisiones/sin-ventas-importadas' } },
    '/flujos/comprador-paga-tarifa-servicio': { redirect: { statusCode: 301, to: '/flujos/comprador-paga-fee' } }, // no service fee, meter nor plan invoice (2026-12-23)
    '/flujos/elegir-plan-variable': { redirect: { statusCode: 301, to: '/tienda/planes' } },
    '/flujos/reportar-uso-medidor': { redirect: { statusCode: 301, to: '/flujos/pago-al-comerciante' } },
    '/flujos/factura-del-plan': { redirect: { statusCode: 301, to: '/tienda/planes' } },
    '/ciclos/billing-subscription-status': { redirect: { statusCode: 301, to: '/glosario/store-plan' } },
    '/ciclos/payment-account': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } }, // no store accounts (2026-12-27)
    '/flujos/abrir-cuenta-pago': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/flujos/cuenta-pago-desconectada': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/flujos/cola-compartida': { redirect: { statusCode: 301, to: '/plataforma/mensajeria' } }, // one vhost per environment
    '/tecnico/api/test-data-seeding': { redirect: { statusCode: 301, to: '/tecnico/api' } }, // no seed commands
    '/tecnico/api/runbooks/asaas-account-setup': { redirect: { statusCode: 301, to: '/tecnico/payments' } }, // previous provider
    '/tecnico/webhooks/asaas': { redirect: { statusCode: 301, to: '/tecnico/webhooks/stripe' } }, // Stripe replaced Asaas
    '/pagos/decisiones/plan-y-modo-en-el-directorio': { redirect: { statusCode: 301, to: '/pagos/decisiones/plan-en-el-directorio' } }, // stores have no mode
    '/proveedores/decisiones/cuenta-por-organizacion': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pool-de-cuentas' } }, // pool of Merkaly accounts
    '/pagos/decisiones/plataforma-cobra-y-libera': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } }, // replaced decisions and retired terms (2026-12-29)
    '/pagos/decisiones/cuentas-de-pago-accounts-v2': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/planes-free-y-variable': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/ganancia-al-pagar': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/medidor-con-entornos-iguales': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/deuda-del-contracargo-perdido': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/deudas-se-cobran-de-la-cuenta': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/cobro-en-cuenta-merkaly': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/retiros-manuales': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/split-solo-el-lucro': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/pagos/decisiones/plan-en-auth0': { redirect: { statusCode: 301, to: '/pagos/decisiones/plan-en-el-directorio' } },
    '/pagos/decisiones/reconciliador': { redirect: { statusCode: 301, to: '/pedidos/decisiones/relectura-de-pedidos-abiertos' } },
    '/pagos/decisiones/un-mensaje-por-proveedor': { redirect: { statusCode: 301, to: '/plataforma/decisiones/webhooks-puerta-sin-exchange' } },
    '/pagos/decisiones/merkaly-presta-reembolsos': { redirect: { statusCode: 301, to: '/pagos/decisiones/quien-cancela-paga-las-tarifas' } },
    '/pagos/decisiones/tarifa-en-reembolsos': { redirect: { statusCode: 301, to: '/pagos/decisiones/quien-cancela-paga-las-tarifas' } },
    '/pedidos/decisiones/flete-minimo-sin-frete-gratis': { redirect: { statusCode: 301, to: '/pedidos/decisiones/flete-gratis-cubierto-por-merkaly' } },
    '/proveedores/decisiones/solo-cuenta-propia': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pool-de-cuentas' } },
    '/proveedores/decisiones/cuenta-de-catalogo': { redirect: { statusCode: 301, to: '/proveedores/decisiones/pool-de-cuentas' } },
    '/tecnico/nest/proposal': { redirect: { statusCode: 301, to: '/tecnico/nest' } },
    '/glosario/asaas': { redirect: { statusCode: 301, to: '/glosario/stripe' } },
    '/glosario/invoke': { redirect: { statusCode: 301, to: '/tecnico/payments/contract' } },
    '/glosario/identity-signup-requested': { redirect: { statusCode: 301, to: '/identidad/decisiones/registro-en-www' } },
    '/glosario/payment-account': { redirect: { statusCode: 301, to: '/pagos/decisiones/merkaly-cobra-y-paga-cada-mes' } },
    '/glosario/service-fee': { redirect: { statusCode: 301, to: '/glosario/fee' } },
    '/glosario/unique-product-sold': { redirect: { statusCode: 301, to: '/glosario/commission' } },
    '/glosario/merkaly-at-risk': { redirect: { statusCode: 301, to: '/pagos/cockpit-financiero' } },
    '/glosario/merkaly-billed': { redirect: { statusCode: 301, to: '/pagos/cockpit-financiero' } },
    '/glosario/merkaly-incoming': { redirect: { statusCode: 301, to: '/pagos/cockpit-financiero' } },
    '/glosario/merkaly-result': { redirect: { statusCode: 301, to: '/pagos/cockpit-financiero' } },
    '/**': {
      headers: {
        'referrer-policy': 'strict-origin-when-cross-origin',
        'strict-transport-security': 'max-age=31536000', // no includeSubDomains: covers only docs
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY', // nobody frames the docs
      },
      robots: 'noindex', // out of search engines; robots.txt stays open so crawlers can read this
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
