import type { GlossaryCollectionItem, TopologiesCollectionItem } from '@nuxt/content';
import type { DocsIndex } from '~/utils/docs.index';

export type TopologyNodeKind = 'publisher' | 'exchange' | 'queue' | 'consumer';

export interface TopologyItem { mono?: boolean; term?: GlossaryCollectionItem; text: string } // a name shown in the panel or a table

export interface TopologyFact { items: TopologyItem[]; label: string }

export interface TopologyDetail { facts: TopologyFact[]; summary?: string; term?: GlossaryCollectionItem; title: string }

export interface TopologyNode { caption?: string; detail: TopologyDetail; h: number; id: string; kind: TopologyNodeKind; label: string; w: number; x: number; y: number }

export interface TopologyEdge { begin: string; color: string; duration: string; from: string; id: string; path: string; to: string }

export interface TopologyHop { color: string; message?: TopologyItem; stops: TopologyItem[] }

export interface TopologyJourney { colors: Record<string, string>; hops: TopologyHop[]; id: string; nodeIds: string[]; summary: string; title: string }

export interface TopologyQueueRow { consumer: TopologyItem; exchanges: TopologyItem[]; messages: TopologyItem[]; note?: string; publishers: string; queue: TopologyItem; retry: boolean }

export interface TopologyExchangeRow { exchange: TopologyItem; note?: string; owner: string; publishers: string; queues: TopologyItem[] }

export interface TopologyView {
  columns: { label: string; x: number }[];
  edges: TopologyEdge[];
  exchangeRows: TopologyExchangeRow[];
  height: number;
  issues: string[];
  journeys: TopologyJourney[];
  legend: { color: string; label: string }[];
  nodes: TopologyNode[];
  queueRows: TopologyQueueRow[];
  title: string;
  width: number;
}

type Topology = TopologiesCollectionItem;

type Queue = Topology['queues'][number];

type Binding = Queue['bindings'][number];

const COLUMN_KINDS: TopologyNodeKind[] = ['publisher', 'exchange', 'queue', 'consumer'];

export const TOPOLOGY_LAYOUT = {
  columns: { consumer: { w: 150, x: 886 }, exchange: { w: 190, x: 286 }, publisher: { w: 190, x: 16 }, queue: { w: 250, x: 556 } },
  gap: 62, // minimum distance between two nodes of a column
  height: 44,
  padding: 16,
  row: 58, // distance between two queues
  series: 6, // --mk-series-* colors in app.css
  top: 56, // center of the first row, below the column titles
  width: 1052,
};

const NEUTRAL_COLOR = 'var(--ui-text-muted)'; // several publishers share the edge

export const getTopologyNodeId = (kind: TopologyNodeKind, name: string) => `${kind}:${name}`;

const getEdgeId = (from: string, to: string) => `${from}>${to}`;

const getUnique = <T>(items: T[]) => [...new Set(items)];

const getMean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length; // NaN when empty

const spreadCenters = (desired: number[], bottom: number) => { // keep the file order, push apart what overlaps
  const { gap, top } = TOPOLOGY_LAYOUT;
  const placed: number[] = [];

  desired.forEach((value, index) => placed.push(Math.max(Number.isNaN(value) ? top : Math.round(value), index ? placed[index - 1]! + gap : top)));

  for (let index = placed.length - 1; index >= 0; index--) {
    placed[index] = Math.min(placed[index]!, index === placed.length - 1 ? bottom : placed[index + 1]! - gap);
  }

  return placed;
};

const getPublisherIds = (binding: Binding) => binding.publishers ?? [];

const getQueuePublisherIds = (queue: Queue) => getUnique(queue.bindings.flatMap(getPublisherIds));

export const getTopologyIssues = (topology: Topology, terms: GlossaryCollectionItem[]) => { // broken references, shown loudly on the page
  const issues: string[] = [];
  const stems = new Set(terms.map(term => term.stem));
  const serviceIds = new Set(topology.services.map(service => service.id));
  const exchangeNames = new Set(topology.exchanges.map(exchange => exchange.name));
  const queues = new Map(topology.queues.map(queue => [queue.name, queue]));

  const checkTerm = (owner: string, term?: string) => {
    if (term && !stems.has(term)) {
      issues.push(`${owner}: el término "${term}" no existe en el glosario`);
    }
  };

  const checkUnique = (kind: string, names: string[]) => names.forEach((name, index) => {
    if (names.indexOf(name) !== index) {
      issues.push(`${kind} repetido: ${name}`);
    }
  });

  checkUnique('servicio', topology.services.map(service => service.id));
  checkUnique('exchange', topology.exchanges.map(exchange => exchange.name));
  checkUnique('cola', topology.queues.map(queue => queue.name));
  checkUnique('recorrido', topology.journeys.map(journey => journey.id));

  topology.services.forEach(service => checkTerm(service.id, service.term));
  topology.exchanges.forEach(exchange => checkTerm(exchange.name, exchange.term));

  topology.queues.forEach((queue) => {
    checkTerm(queue.name, queue.term);

    if (!serviceIds.has(queue.consumer)) {
      issues.push(`${queue.name}: el servicio "${queue.consumer}" (consumer) no existe`);
    }
    if (!queue.bindings.length) {
      issues.push(`${queue.name}: no está ligada a ningún exchange`);
    }
    if (getUnique(queue.bindings.map(binding => binding.exchange)).length > 1) {
      issues.push(`${queue.name}: está ligada a más de un exchange`); // one owner per queue
    }

    queue.bindings.forEach((binding) => {
      if (!exchangeNames.has(binding.exchange)) {
        issues.push(`${queue.name}: el exchange "${binding.exchange}" no existe`);
      }

      getPublisherIds(binding).filter(id => !serviceIds.has(id)).forEach(id => issues.push(`${queue.name}: el servicio "${id}" (publisher) no existe`));
    });
  });

  topology.exchanges.filter(exchange => !topology.queues.some(queue => queue.bindings.some(binding => binding.exchange === exchange.name)))
    .forEach(exchange => issues.push(`${exchange.name}: ninguna cola está ligada a este exchange`));

  topology.journeys.forEach(journey => journey.hops.forEach((hop, index) => {
    const where = `recorrido "${journey.id}", paso ${index + 1}`;
    const queue = queues.get(hop.queue);
    const binding = queue?.bindings.find(item => item.exchange === hop.exchange);

    if (!serviceIds.has(hop.publisher)) {
      issues.push(`${where}: el servicio "${hop.publisher}" no existe`);
    }
    if (!exchangeNames.has(hop.exchange)) {
      issues.push(`${where}: el exchange "${hop.exchange}" no existe`);
    }
    if (!queue) {
      issues.push(`${where}: la cola "${hop.queue}" no existe`);
    }
    if (queue && !binding) {
      issues.push(`${where}: la cola "${hop.queue}" no está ligada a "${hop.exchange}"`);
    }
    if (binding && !getPublisherIds(binding).includes(hop.publisher)) {
      issues.push(`${where}: "${hop.publisher}" no publica en "${hop.exchange}" para "${hop.queue}"`);
    }
  }));

  return issues;
};

export const buildTopologyView = (topology: Topology, terms: GlossaryCollectionItem[]): TopologyView => {
  const { columns, gap, height, padding, row, series, top } = TOPOLOGY_LAYOUT;
  const termsByStem = new Map(terms.map(term => [term.stem, term]));
  const termsByName = new Map(terms.map(term => [term.name, term]));
  const services = new Map(topology.services.map(service => [service.id, service]));
  const queues = new Map(topology.queues.map(queue => [queue.name, queue]));

  const findTermByStem = (stem?: string) => stem ? termsByStem.get(stem) : undefined;

  const getServiceLabel = (id: string) => services.get(id)?.label ?? id;
  const getServiceColor = (id: string) => `var(--mk-series-${topology.services.findIndex(service => service.id === id) % series + 1})`;
  const getSharedColor = (ids: string[]) => ids.length === 1 ? getServiceColor(ids[0]!) : NEUTRAL_COLOR;

  const getServiceItem = (id: string): TopologyItem => ({ term: findTermByStem(services.get(id)?.term), text: getServiceLabel(id) });
  const getExchangeItem = (name: string): TopologyItem => ({ mono: true, term: findTermByStem(topology.exchanges.find(exchange => exchange.name === name)?.term), text: name });
  const getQueueItem = (name: string): TopologyItem => ({ mono: true, term: findTermByStem(queues.get(name)?.term), text: name });
  const getMessageItem = (key: string): TopologyItem => ({ mono: true, term: termsByName.get(key), text: key }); // linked when a term has that exact name

  const getBindingPublishers = (binding: Binding, consumer: string) => { // "webhooks (Auth0)", "el propio api"
    const names = getPublisherIds(binding).map(id => id === consumer ? TOPOLOGY_LABELS.self(getServiceLabel(id)) : getServiceLabel(id));

    if (!names.length) {
      return '';
    }

    return `${names.join(' y ')}${binding.origin ? ` (${binding.origin})` : ''}`;
  };

  const getQueuePublishers = (queue: Queue) => queue.bindings.map(binding => getBindingPublishers(binding, queue.consumer)).filter(Boolean).join('; ') || TOPOLOGY_LABELS.nobody;

  const getExchangeQueues = (name: string) => topology.queues.filter(queue => queue.bindings.some(binding => binding.exchange === name));

  const getExchangePublisherIds = (name: string) => topology.services.map(service => service.id)
    .filter(id => topology.queues.some(queue => queue.bindings.some(binding => binding.exchange === name && getPublisherIds(binding).includes(id))));

  const getExchangePublishers = (name: string) => getExchangePublisherIds(name).map((id) => { // "webhooks (AliExpress)"
    const origins = getUnique(topology.queues.flatMap(queue => queue.bindings)
      .filter(binding => binding.exchange === name && binding.origin && getPublisherIds(binding).length === 1 && getPublisherIds(binding)[0] === id)
      .map(binding => binding.origin!));

    return `${getServiceLabel(id)}${origins.length ? ` (${origins.join(', ')})` : ''}`;
  }).join('; ') || TOPOLOGY_LABELS.nobody;

  const publishers = topology.services.filter(service => topology.queues.some(queue => getQueuePublisherIds(queue).includes(service.id)));
  const consumers = topology.services.filter(service => topology.queues.some(queue => queue.consumer === service.id));

  // layout: queues set the rows, every other column sits at the average height of what it connects to
  const rows = Math.max(1, topology.queues.length);
  const bottom = top + Math.max((rows - 1) * row, (Math.max(publishers.length, topology.exchanges.length, consumers.length) - 1) * gap);

  const queueCenters = new Map(topology.queues.map((queue, index) => [queue.name, top + index * row]));

  const exchangeCenters = new Map(spreadCenters(
    topology.exchanges.map(exchange => getMean(getExchangeQueues(exchange.name).map(queue => queueCenters.get(queue.name)!))),
    bottom,
  ).map((center, index) => [topology.exchanges[index]!.name, center]));

  const publisherCenters = spreadCenters(
    publishers.map(service => getMean(topology.exchanges.filter(exchange => getExchangePublisherIds(exchange.name).includes(service.id)).map(exchange => exchangeCenters.get(exchange.name)!))),
    bottom,
  );

  const consumerCenters = spreadCenters(
    consumers.map(service => getMean(topology.queues.filter(queue => queue.consumer === service.id).map(queue => queueCenters.get(queue.name)!))),
    bottom,
  );

  const getBox = (kind: TopologyNodeKind, center: number) => ({ h: height, w: columns[kind].w, x: columns[kind].x, y: center - height / 2 });

  const nodes: TopologyNode[] = [
    ...publishers.map((service, index): TopologyNode => ({
      ...getBox('publisher', publisherCenters[index]!),
      caption: service.caption,
      detail: {
        facts: [{ items: topology.exchanges.filter(exchange => getExchangePublisherIds(exchange.name).includes(service.id)).map(exchange => getExchangeItem(exchange.name)), label: TOPOLOGY_LABELS.publishesIn }],
        summary: findTermByStem(service.term)?.summary,
        term: findTermByStem(service.term),
        title: service.label,
      },
      id: getTopologyNodeId('publisher', service.id),
      kind: 'publisher',
      label: service.label,
    })),
    ...topology.exchanges.map((exchange): TopologyNode => ({
      ...getBox('exchange', exchangeCenters.get(exchange.name)!),
      detail: {
        facts: [
          { items: [{ text: exchange.owner }], label: TOPOLOGY_LABELS.owner },
          { items: getExchangePublisherIds(exchange.name).map(getServiceItem), label: TOPOLOGY_LABELS.publishedBy },
          { items: getExchangeQueues(exchange.name).map(queue => getQueueItem(queue.name)), label: TOPOLOGY_LABELS.feeds },
        ],
        summary: [findTermByStem(exchange.term)?.summary, exchange.note].filter(Boolean).join(' '),
        term: findTermByStem(exchange.term),
        title: exchange.name,
      },
      id: getTopologyNodeId('exchange', exchange.name),
      kind: 'exchange',
      label: exchange.name,
    })),
    ...topology.queues.map((queue): TopologyNode => ({
      ...getBox('queue', queueCenters.get(queue.name)!),
      caption: queue.retry ? TOPOLOGY_LABELS.withRetry : TOPOLOGY_LABELS.withoutRetry,
      detail: {
        facts: [
          { items: [getServiceItem(queue.consumer)], label: TOPOLOGY_LABELS.consumedBy },
          { items: queue.bindings.map(binding => getExchangeItem(binding.exchange)), label: TOPOLOGY_LABELS.boundTo },
          { items: queue.bindings.flatMap(binding => binding.keys ?? []).map(getMessageItem), label: TOPOLOGY_LABELS.messages },
          { items: [{ text: getQueuePublishers(queue) }], label: TOPOLOGY_LABELS.putBy },
          { items: [{ text: queue.retry ? TOPOLOGY_LABELS.withRetry : TOPOLOGY_LABELS.withoutRetry }], label: TOPOLOGY_LABELS.retries },
        ],
        summary: [findTermByStem(queue.term)?.summary, queue.note].filter(Boolean).join(' '),
        term: findTermByStem(queue.term),
        title: queue.name,
      },
      id: getTopologyNodeId('queue', queue.name),
      kind: 'queue',
      label: queue.name,
    })),
    ...consumers.map((service, index): TopologyNode => ({
      ...getBox('consumer', consumerCenters[index]!),
      detail: {
        facts: [{ items: topology.queues.filter(queue => queue.consumer === service.id).map(queue => getQueueItem(queue.name)), label: TOPOLOGY_LABELS.consumes }],
        summary: findTermByStem(service.term)?.summary,
        term: findTermByStem(service.term),
        title: service.label,
      },
      id: getTopologyNodeId('consumer', service.id),
      kind: 'consumer',
      label: service.label,
    })),
  ];

  const nodesById = new Map(nodes.map(node => [node.id, node]));

  const links = [ // from, to and the color of who publishes what travels there
    ...publishers.flatMap(service => topology.exchanges.filter(exchange => getExchangePublisherIds(exchange.name).includes(service.id))
      .map(exchange => ({ color: getServiceColor(service.id), from: getTopologyNodeId('publisher', service.id), to: getTopologyNodeId('exchange', exchange.name) }))),
    ...topology.queues.flatMap(queue => queue.bindings
      .map(binding => ({ color: getSharedColor(getPublisherIds(binding)), from: getTopologyNodeId('exchange', binding.exchange), to: getTopologyNodeId('queue', queue.name) }))),
    ...topology.queues
      .map(queue => ({ color: getSharedColor(getQueuePublisherIds(queue)), from: getTopologyNodeId('queue', queue.name), to: getTopologyNodeId('consumer', queue.consumer) })),
  ];

  const edges = links.flatMap((link, index): TopologyEdge[] => {
    const from = nodesById.get(link.from);
    const to = nodesById.get(link.to);

    if (!from || !to) {
      return []; // broken reference: listed in issues
    }

    const [x1, y1, x2, y2] = [from.x + from.w, from.y + from.h / 2, to.x, to.y + to.h / 2];
    const middle = (x1 + x2) / 2;

    return [{
      ...link,
      begin: `-${(index * 0.37 % 2).toFixed(2)}s`, // negative: every dot is already on its way at load, same on server and client
      duration: `${(2.2 + index * 0.61 % 1.6).toFixed(2)}s`,
      id: getEdgeId(link.from, link.to),
      path: `M${x1},${y1} C${middle},${y1} ${middle},${y2} ${x2},${y2}`,
    }];
  });

  const journeys = topology.journeys.map((journey): TopologyJourney => {
    const colors: Record<string, string> = {};
    const nodeIds: string[] = [];

    const hops = journey.hops.map((hop): TopologyHop => {
      const consumer = queues.get(hop.queue)?.consumer;
      const path = [getTopologyNodeId('publisher', hop.publisher), getTopologyNodeId('exchange', hop.exchange), getTopologyNodeId('queue', hop.queue), ...(consumer ? [getTopologyNodeId('consumer', consumer)] : [])];

      path.slice(1).forEach((id, index) => (colors[getEdgeId(path[index]!, id)] = getServiceColor(hop.publisher)));
      nodeIds.push(...path);

      return {
        color: getServiceColor(hop.publisher),
        message: hop.message ? getMessageItem(hop.message) : undefined,
        stops: [getServiceItem(hop.publisher), getExchangeItem(hop.exchange), getQueueItem(hop.queue), ...(consumer ? [getServiceItem(consumer)] : [])],
      };
    });

    return { colors, hops, id: journey.id, nodeIds: getUnique(nodeIds), summary: journey.summary, title: journey.title };
  });

  return {
    columns: COLUMN_KINDS.map(kind => ({ label: TOPOLOGY_LABELS.columns[kind], x: columns[kind].x })),
    edges,
    exchangeRows: topology.exchanges.map(exchange => ({
      exchange: getExchangeItem(exchange.name),
      note: exchange.note,
      owner: exchange.owner,
      publishers: getExchangePublishers(exchange.name),
      queues: getExchangeQueues(exchange.name).map(queue => getQueueItem(queue.name)),
    })),
    height: bottom + height / 2 + padding,
    issues: getTopologyIssues(topology, terms),
    journeys,
    legend: [
      ...publishers.map(service => ({ color: getServiceColor(service.id), label: TOPOLOGY_LABELS.legend(service.label, service.caption) })),
      { color: NEUTRAL_COLOR, label: TOPOLOGY_LABELS.legendShared },
    ],
    nodes,
    queueRows: topology.queues.map(queue => ({
      consumer: getServiceItem(queue.consumer),
      exchanges: queue.bindings.map(binding => getExchangeItem(binding.exchange)),
      messages: queue.bindings.flatMap(binding => binding.keys ?? []).map(getMessageItem),
      note: queue.note,
      publishers: getQueuePublishers(queue),
      queue: getQueueItem(queue.name),
      retry: queue.retry,
    })),
    title: topology.title,
    width: TOPOLOGY_LAYOUT.width,
  };
};

export const findTopologyView = (stem: string, index?: DocsIndex | null) => { // the map and both tables of one data/topologies file
  const topology = index?.topologies.find(item => item.stem === stem);

  return topology ? buildTopologyView(topology, index?.terms ?? []) : undefined;
};
