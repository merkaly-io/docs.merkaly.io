import { fileURLToPath } from 'node:url';
import { defineCollection, defineContentConfig, z } from '@nuxt/content';
import { DOMAINS, NODE_KINDS, STEP_KINDS, TERM_TYPES } from './shared/utils/docs';

// Docus keeps its own `docs` and `landing` collections (markdown in content/); these are the data ones
// optional fields are read with a fallback: Content does not apply zod defaults to nested data

const getDataDir = (folder: string) => fileURLToPath(new URL(`./data/${folder}`, import.meta.url)); // absolute: Content resolves ~~ without a separator

const glossarySchema = z.object({
  details: z.string().optional(), // longer explanation, plain text
  domain: z.enum(DOMAINS), // layer it belongs to
  name: z.string(), // as written in code: payment.confirmed, merkaly.payments-charges
  owner: z.string().optional(), // stem of the service term that owns it
  relations: z.array(z.string()).optional(), // stems of related terms
  source: z.string().optional(), // where it lives in code: repo and path
  summary: z.string(), // one or two lines
  type: z.enum(TERM_TYPES),
});

const mapSchema = z.object({
  columns: z.array(z.object({ label: z.string(), x: z.number() })).optional(),
  height: z.number(),
  nodes: z.array(z.object({
    caption: z.string().optional(),
    h: z.number(),
    id: z.string(),
    kind: z.enum(NODE_KINDS),
    label: z.string(),
    term: z.string().optional(), // glossary stem
    w: z.number(),
    x: z.number(),
    y: z.number(),
  })),
  title: z.string(),
  width: z.number(),
});

const flowStepSchema = z.object({
  description: z.string().optional(),
  from: z.string().optional(), // node id: a message travels from -> to
  kind: z.enum(STEP_KINDS),
  label: z.string().optional(), // text on the packet
  node: z.string().optional(), // node id: work inside one node
  term: z.string().optional(), // glossary stem of the message
  title: z.string(),
  to: z.string().optional(),
}).refine(step => Boolean(step.node) || Boolean(step.from && step.to), 'a step needs node, or from and to');

const flowSchema = z.object({
  domain: z.enum(DOMAINS),
  map: z.string(), // stem of the map with the nodes
  order: z.number().optional(),
  steps: z.array(flowStepSchema),
  summary: z.string(),
  title: z.string(),
});

const lifecycleSchema = z.object({
  domain: z.enum(DOMAINS),
  flags: z.array(z.object({ description: z.string(), id: z.string(), label: z.string() })).optional(),
  mappings: z.array(z.object({
    columns: z.tuple([z.string(), z.string()]),
    rows: z.array(z.object({ from: z.string(), note: z.string().optional(), to: z.string() })),
    title: z.string(),
  })).optional(),
  order: z.number().optional(),
  states: z.array(z.object({
    col: z.number(), // grid position, 0 based
    flags: z.array(z.string()).optional(),
    id: z.string(),
    initial: z.boolean().optional(),
    row: z.number(),
    summary: z.string(),
    term: z.string().optional(), // glossary stem
  })),
  summary: z.string(),
  term: z.string().optional(), // glossary stem of the entity
  title: z.string(),
  transitions: z.array(z.object({
    by: z.string().optional(), // who triggers it: a glossary stem when there is one (stripe, api), plain text otherwise (comprador)
    from: z.string(),
    to: z.string(),
    trigger: z.string(),
  })),
});

const entityMapSchema = z.object({ // one per domain, the file stem is the domain
  entities: z.array(z.object({
    caption: z.string().optional(), // where it lives: Auth0, PostgreSQL, the provider
    col: z.number(), // grid position, 0 based
    fields: z.array(z.object({ name: z.string(), note: z.string().optional() })).optional(), // the fields worth knowing
    id: z.string(),
    label: z.string(),
    outside: z.boolean().optional(), // belongs to another domain, drawn faded
    row: z.number(),
    summary: z.string(),
    term: z.string().optional(), // glossary stem
  })),
  relations: z.array(z.object({
    from: z.string(),
    label: z.string(), // verb read from -> to: tiene, pertenece a
    many: z.boolean().optional(), // one from has many to
    to: z.string(),
  })),
});

const topologySchema = z.object({ // exchanges and queues of the broker: the single source of the messaging diagram and its tables
  exchanges: z.array(z.object({
    name: z.string(), // as in the broker: merkaly.api
    note: z.string().optional(),
    owner: z.string(), // who owns the domain, plain text
    term: z.string().optional(), // glossary stem
  })),
  journeys: z.array(z.object({
    hops: z.array(z.object({ // one message: publisher -> exchange -> queue -> its consumer
      exchange: z.string(),
      message: z.string().optional(), // routing key that travels
      publisher: z.string(), // service id
      queue: z.string(),
    })),
    id: z.string(),
    summary: z.string(),
    title: z.string(),
  })),
  queues: z.array(z.object({
    bindings: z.array(z.object({ // all to the same exchange: the owner of the queue
      exchange: z.string(), // exchange name
      keys: z.array(z.string()).optional(), // routing keys bound
      origin: z.string().optional(), // where the publisher gets them from: Auth0, ruta /stripe
      publishers: z.array(z.string()).optional(), // service ids that publish those keys
    })),
    consumer: z.string(), // service id
    name: z.string(), // as in the broker: merkaly.<owner>-<topic>, merkaly.payments-charges
    note: z.string().optional(),
    retry: z.boolean(), // has .retry and .dlq
    term: z.string().optional(), // glossary stem
  })),
  services: z.array(z.object({
    caption: z.string().optional(), // what it publishes, shown under the publisher
    id: z.string(),
    label: z.string(),
    term: z.string().optional(), // glossary stem
  })),
  title: z.string(),
});

export default defineContentConfig({
  collections: {
    entities: defineCollection({ schema: entityMapSchema, source: { cwd: getDataDir('entities'), include: '*.yml' }, type: 'data' }),
    flows: defineCollection({ schema: flowSchema, source: { cwd: getDataDir('flows'), include: '*.yml' }, type: 'data' }),
    glossary: defineCollection({ schema: glossarySchema, source: { cwd: getDataDir('glossary'), include: '*.yml' }, type: 'data' }),
    lifecycles: defineCollection({ schema: lifecycleSchema, source: { cwd: getDataDir('lifecycles'), include: '*.yml' }, type: 'data' }),
    maps: defineCollection({ schema: mapSchema, source: { cwd: getDataDir('maps'), include: '*.yml' }, type: 'data' }),
    topologies: defineCollection({ schema: topologySchema, source: { cwd: getDataDir('topologies'), include: '*.yml' }, type: 'data' }),
  },
});
