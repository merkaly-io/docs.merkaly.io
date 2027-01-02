import type { EntitiesCollectionItem, FlowsCollectionItem, GlossaryCollectionItem, LifecyclesCollectionItem, MapsCollectionItem, TopologiesCollectionItem } from '@nuxt/content';

export interface DocsIndex {
  entities: EntitiesCollectionItem[];
  flows: FlowsCollectionItem[];
  lifecycles: LifecyclesCollectionItem[];
  maps: MapsCollectionItem[];
  terms: GlossaryCollectionItem[];
  topologies: TopologiesCollectionItem[];
}

export const loadDocsIndex = async (): Promise<DocsIndex> => {
  const [entities, flows, lifecycles, maps, terms, topologies] = await Promise.all([
    queryCollection('entities').all(),
    queryCollection('flows').order('order', 'ASC').all(),
    queryCollection('lifecycles').order('order', 'ASC').all(),
    queryCollection('maps').all(),
    queryCollection('glossary').order('name', 'ASC').all(),
    queryCollection('topologies').all(),
  ]);

  return { entities, flows, lifecycles, maps, terms, topologies };
};

export const getFlowTermStems = (flow: FlowsCollectionItem, index: DocsIndex) => { // the messages and the nodes the flow touches
  const nodes = index.maps.find(map => map.stem === flow.map)?.nodes ?? [];
  const nodeIds = new Set(flow.steps.flatMap(step => [step.from, step.to, step.node]));
  const nodeTerms = nodes.filter(node => nodeIds.has(node.id)).map(node => node.term);

  return new Set([...nodeTerms, ...flow.steps.map(step => step.term)].filter(Boolean));
};

export const getFlowIssues = (flow: FlowsCollectionItem, index: DocsIndex) => { // broken references, shown loudly on the page
  const map = index.maps.find(item => item.stem === flow.map);

  if (!map) {
    return [`el mapa "${flow.map}" no existe`];
  }

  const issues: string[] = [];
  const stems = new Set(index.terms.map(term => term.stem));
  const nodeIds = new Set(map.nodes.map(node => node.id));

  map.nodes.filter(node => node.term && !stems.has(node.term)).forEach(node => issues.push(`nodo "${node.id}": el término "${node.term}" no existe en el glosario`));

  flow.steps.forEach((step, position) => {
    const where = `paso ${position + 1}`;

    [step.from, step.to, step.node].filter(id => id && !nodeIds.has(id)).forEach(id => issues.push(`${where}: el nodo "${id}" no existe en el mapa "${flow.map}"`));

    if (step.term && !stems.has(step.term)) {
      issues.push(`${where}: el término "${step.term}" no existe en el glosario`);
    }
  });

  return issues;
};

export const getEntityMapIssues = (map: EntitiesCollectionItem, index: DocsIndex) => { // broken references, shown loudly on the page
  const stems = new Set(index.terms.map(term => term.stem));
  const entityIds = new Set(map.entities.map(entity => entity.id));

  return [
    ...map.entities.filter(entity => entity.term && !stems.has(entity.term)).map(entity => `entidad "${entity.id}": el término "${entity.term}" no existe en el glosario`),
    ...map.relations.flatMap(relation => [relation.from, relation.to]).filter(id => !entityIds.has(id)).map(id => `relación: la entidad "${id}" no existe`),
  ];
};

export const getTermIssues = (term: GlossaryCollectionItem, index: DocsIndex) => { // broken references, shown loudly on the page
  const stems = new Set(index.terms.map(item => item.stem));

  return [term.owner, ...term.relations ?? []].filter(stem => stem && !stems.has(stem)).map(stem => `el término "${stem}" no existe en el glosario`);
};

export const getTermAppearances = (stem: string, index: DocsIndex) => ({
  flows: index.flows.filter(flow => getFlowTermStems(flow, index).has(stem)),
  lifecycles: index.lifecycles.filter(lifecycle => lifecycle.term === stem
    || lifecycle.states.some(state => state.term === stem)
    || lifecycle.transitions.some(transition => transition.by === stem)),
});

export const getRelatedTerms = (term: GlossaryCollectionItem, index: DocsIndex) => { // both ways: what it names and what names it
  const stems = new Set([...term.relations ?? [], ...index.terms.filter(item => item.relations?.includes(term.stem)).map(item => item.stem)]);

  return index.terms.filter(item => stems.has(item.stem) && item.stem !== term.stem);
};

export const getOwnedTerms = (stem: string, index: DocsIndex) => index.terms.filter(term => term.owner === stem);

export const findTerm = (stem: string | undefined, index: DocsIndex) => index.terms.find(term => term.stem === stem);
