import type { Domain, StepKind, TermType } from '#shared/utils/docs';

// Spanish UI copy in one place: the future i18n selector swaps this file for locale messages

export const TERM_TYPE_LABELS: Record<TermType, string> = {
  command: 'comando',
  concept: 'concepto',
  entity: 'entidad',
  event: 'evento',
  exchange: 'exchange',
  provider: 'proveedor externo',
  queue: 'cola',
  route: 'ruta HTTP',
  service: 'servicio',
  status: 'estado',
};

export const TERM_TYPE_COLORS: Record<TermType, 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'> = {
  command: 'error',
  concept: 'neutral',
  entity: 'primary',
  event: 'warning',
  exchange: 'secondary',
  provider: 'neutral',
  queue: 'success',
  route: 'info',
  service: 'info',
  status: 'primary',
};

export const STEP_KIND_LABELS: Record<StepKind, string> = {
  command: 'comando',
  error: 'error',
  event: 'evento',
  http: 'HTTP',
  reply: 'respuesta',
};

export const FLOW_SPEEDS = [
  { label: 'lenta', value: 0.6 },
  { label: 'normal', value: 1 },
  { label: 'rápida', value: 1.8 },
];

export const DOMAIN_LABELS: Record<Domain, string> = {
  catalogo: 'Catálogo',
  identidad: 'Identidad',
  pagos: 'Pagos',
  pedidos: 'Pedidos',
  plataforma: 'Plataforma',
  proveedores: 'Proveedores',
  tienda: 'Tienda',
};

export const DOMAIN_ICONS: Record<Domain, string> = {
  catalogo: 'i-lucide-package',
  identidad: 'i-lucide-fingerprint',
  pagos: 'i-lucide-wallet',
  pedidos: 'i-lucide-shopping-bag',
  plataforma: 'i-lucide-boxes',
  proveedores: 'i-lucide-truck',
  tienda: 'i-lucide-store',
};

export const ISSUE_LABELS = {
  entities: 'El mapa de entidades tiene referencias rotas',
  flow: 'El flujo tiene referencias rotas',
  lifecycle: 'El ciclo de vida tiene referencias rotas',
  term: 'El término tiene referencias rotas',
};

export const TOPOLOGY_LABELS = {
  all: 'Ver todo',
  boundTo: 'Ligada a',
  columns: { consumer: 'quién consume', exchange: 'exchange', publisher: 'quién publica', queue: 'cola' },
  consumedBy: 'La consume',
  consumes: 'Consume',
  feeds: 'Alimenta',
  glossary: 'Ver en el glosario',
  hint: 'Se resalta su camino y aparece qué mensajes lleva. Los puntos muestran hacia dónde viaja cada mensaje.',
  idle: 'Toca una cola, un exchange, un servicio o un recorrido',
  issues: 'La topología tiene referencias rotas',
  journey: 'Recorrido',
  kinds: { consumer: 'servicio que consume', exchange: 'exchange', publisher: 'servicio que publica', queue: 'cola' },
  legend: (label: string, caption?: string) => `publica ${label}${caption ? ` (${caption})` : ''}`,
  legendShared: 'lo publican varios, o nadie hoy',
  messages: 'Mensajes',
  nobody: 'nadie',
  owner: 'Dueño',
  publishedBy: 'Publican en él',
  publishesIn: 'Publica en',
  putBy: 'Quién los pone',
  retries: 'Reintentos',
  self: (label: string) => `el propio ${label}`,
  tables: {
    exchanges: ['Exchange', 'Dueño', 'Quién publica ahí', 'Colas ligadas'],
    queues: ['Cola', 'Consume', 'Ligada a', 'Mensajes', 'Quién los pone', 'Reintentos'],
  },
  withRetry: 'con .retry y .dlq',
  withoutRetry: 'sin .retry ni .dlq',
};
