import type { EntitiesCollectionItem, FlowsCollectionItem, GlossaryCollectionItem, LifecyclesCollectionItem, MapsCollectionItem, TopologiesCollectionItem } from '@nuxt/content';

export const renderTermMarkdown = (term: GlossaryCollectionItem) => [
  `## ${term.name} (${term.type})`,
  '',
  term.summary,
  term.details ? `\n${term.details}` : '',
  `\nDominio: ${term.domain}`,
  term.owner ? `\nDueño: ${term.owner}` : '',
  term.relations?.length ? `Relacionado con: ${term.relations.join(', ')}` : '',
  term.source ? `En el código: ${term.source}` : '',
].filter(Boolean).join('\n');

export const renderFlowMarkdown = (flow: FlowsCollectionItem, map?: MapsCollectionItem) => {
  const labels = Object.fromEntries((map?.nodes ?? []).map(node => [node.id, node.label]));
  const steps = flow.steps.map((step, index) => {
    const where = step.node ? labels[step.node] ?? step.node : `${labels[step.from!] ?? step.from} -> ${labels[step.to!] ?? step.to}`;

    return `${index + 1}. [${step.kind}] ${where}${step.label ? ` (${step.label})` : ''}: ${step.title}. ${step.description ?? ''}`.trim();
  });

  return [`## Flujo: ${flow.title}`, '', `Dominio: ${flow.domain}`, '', flow.summary, '', ...steps].join('\n');
};

export const renderLifecycleMarkdown = (lifecycle: LifecyclesCollectionItem) => [
  `## Ciclo de vida: ${lifecycle.title}`,
  '',
  `Dominio: ${lifecycle.domain}`,
  '',
  lifecycle.summary,
  '',
  '### Estados',
  ...lifecycle.states.map(state => `- ${state.id}${state.flags?.length ? ` [${state.flags.join(', ')}]` : ''}: ${state.summary}`),
  '',
  '### Transiciones',
  ...lifecycle.transitions.map(transition => `- ${transition.from} -> ${transition.to}${transition.by ? ` (por ${transition.by})` : ''}: ${transition.trigger}`),
  ...(lifecycle.flags ?? []).map(flag => `\nGrupo "${flag.label}": ${flag.description}`),
  ...(lifecycle.mappings ?? []).flatMap(mapping => [`\n### ${mapping.title}`, ...mapping.rows.map(row => `- ${row.from} -> ${row.to}${row.note ? ` (${row.note})` : ''}`)]),
].join('\n');

export const renderEntityMapMarkdown = (map: EntitiesCollectionItem) => {
  const labels = Object.fromEntries(map.entities.map(entity => [entity.id, entity.label]));

  return [
    `## Entidades: ${map.stem}`,
    '',
    ...map.entities.map(entity => [
      `- ${entity.label}${entity.caption ? ` (${entity.caption})` : ''}${entity.outside ? ' [de otro dominio]' : ''}: ${entity.summary}`,
      ...(entity.fields ?? []).map(field => `  - ${field.name}${field.note ? `: ${field.note}` : ''}`),
    ].join('\n')),
    '',
    '### Relaciones',
    ...map.relations.map(relation => `- ${labels[relation.from] ?? relation.from} ${relation.label} ${labels[relation.to] ?? relation.to} (${relation.many ? 'uno a muchos' : 'uno a uno'})`),
  ].join('\n');
};

export const renderTopologyMarkdown = (topology: TopologiesCollectionItem) => {
  const labels = Object.fromEntries(topology.services.map(service => [service.id, service.label]));
  const consumers = Object.fromEntries(topology.queues.map(queue => [queue.name, labels[queue.consumer] ?? queue.consumer]));

  return [
    `## ${topology.title}`,
    '',
    '### Exchanges',
    ...topology.exchanges.map(exchange => `- ${exchange.name} (dueño: ${exchange.owner})${exchange.note ? `: ${exchange.note}` : ''}`),
    '',
    '### Colas',
    ...topology.queues.map(queue => [
      `- ${queue.name}: la consume ${consumers[queue.name]}, ${queue.retry ? 'con .retry y .dlq' : 'sin .retry ni .dlq'}.${queue.note ? ` ${queue.note}` : ''}`,
      ...queue.bindings.map((binding) => {
        const publishers = (binding.publishers ?? []).map(id => labels[id] ?? id).join(', ') || 'nadie';

        return `  - ligada a ${binding.exchange}: ${(binding.keys ?? []).join(', ') || 'sin mensajes hoy'} (publica: ${publishers}${binding.origin ? `, ${binding.origin}` : ''})`;
      }),
    ].join('\n')),
    '',
    '### Recorridos',
    ...topology.journeys.map(journey => [
      `- ${journey.title}: ${journey.summary}`,
      ...journey.hops.map((hop, index) => `  ${index + 1}. ${labels[hop.publisher] ?? hop.publisher} -> ${hop.exchange} -> ${hop.queue} -> ${consumers[hop.queue] ?? '?'}${hop.message ? ` (${hop.message})` : ''}`),
    ].join('\n')),
  ].join('\n');
};
