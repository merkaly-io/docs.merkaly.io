<script setup lang="ts">
import { computed, ref, watch } from '#imports';
import type { PropType } from 'vue';
import type { TopologyNode, TopologyView } from '~/utils/topology.view';

const view = defineModel({ required: true, type: Object as PropType<TopologyView> });

const { localePath } = useDocusI18n();

const selection = ref<{ id: string; kind: 'journey' | 'node' } | null>(null);

const selectedJourney = computed(() => selection.value?.kind === 'journey' ? view.value.journeys.find(journey => journey.id === selection.value?.id) : undefined);

const selectedNode = computed(() => selection.value?.kind === 'node' ? view.value.nodes.find(node => node.id === selection.value?.id) : undefined);

const nodeEdges = computed(() => view.value.edges.filter(edge => edge.from === selectedNode.value?.id || edge.to === selectedNode.value?.id));

const activeEdges = computed<Record<string, string> | null>(() => { // edge id -> color, null when nothing is selected
  if (selectedJourney.value) return selectedJourney.value.colors;

  return selectedNode.value ? Object.fromEntries(nodeEdges.value.map(edge => [edge.id, edge.color])) : null;
});

const activeNodes = computed(() => {
  if (selectedJourney.value) return new Set(selectedJourney.value.nodeIds);

  return selectedNode.value ? new Set([selectedNode.value.id, ...nodeEdges.value.flatMap(edge => [edge.from, edge.to])]) : null;
});

const isSelected = (kind: 'journey' | 'node', id: string) => selection.value?.kind === kind && selection.value.id === id;

const getHexagon = (node: TopologyNode) => `${node.x + 14},${node.y} ${node.x + node.w - 14},${node.y} ${node.x + node.w},${node.y + node.h / 2} ${node.x + node.w - 14},${node.y + node.h} ${node.x + 14},${node.y + node.h} ${node.x},${node.y + node.h / 2}`;

function toggleSelection(kind: 'journey' | 'node', id: string) {
  selection.value = isSelected(kind, id) ? null : { id, kind };
}

function clearSelection() {
  selection.value = null;
}

watch(() => view.value.nodes, clearSelection);
</script>

<template>
  <div class="topology-map">
    <div class="topology-map__journeys">
      <template v-for="journey in view.journeys" :key="journey.id">
        <UButton
          :color="isSelected('journey', journey.id) ? 'primary' : 'neutral'"
          :variant="isSelected('journey', journey.id) ? 'solid' : 'outline'"
          size="sm"
          @click="toggleSelection('journey', journey.id)"
        >
          <span v-text="journey.title" />
        </UButton>
      </template>

      <UButton :disabled="!selection" icon="i-lucide-rotate-ccw" color="neutral" variant="ghost" size="sm" @click="clearSelection">
        <span v-text="TOPOLOGY_LABELS.all" />
      </UButton>
    </div>

    <div class="topology-map__canvas">
      <svg :viewBox="`0 0 ${view.width} ${view.height}`" role="img" class="topology-map__svg">
        <title v-text="view.title" />

        <template v-for="column in view.columns" :key="column.label">
          <text :x="column.x" y="18" class="topology-map__column" v-text="column.label" />
        </template>

        <template v-for="edge in view.edges" :key="edge.id">
          <g
            :class="{ 'topology-map__edge--dim': activeEdges && !activeEdges[edge.id], 'topology-map__edge--hot': activeEdges?.[edge.id] }"
            :style="{ '--color': activeEdges?.[edge.id] ?? edge.color }"
            class="topology-map__edge"
          >
            <path :d="edge.path" class="topology-map__line" />

            <circle r="3.6" class="topology-map__dot">
              <animateMotion :path="edge.path" :dur="edge.duration" :begin="edge.begin" repeatCount="indefinite" />
            </circle>
          </g>
        </template>

        <template v-for="node in view.nodes" :key="node.id">
          <g
            :class="[`topology-map__node--${node.kind}`, { 'topology-map__node--dim': activeNodes && !activeNodes.has(node.id), 'topology-map__node--selected': isSelected('node', node.id) }]"
            class="topology-map__node"
            role="button"
            tabindex="0"
            @click="toggleSelection('node', node.id)"
            @keydown.enter.prevent="toggleSelection('node', node.id)"
            @keydown.space.prevent="toggleSelection('node', node.id)"
          >
            <title v-text="`${node.label} (${TOPOLOGY_LABELS.kinds[node.kind]})`" />

            <polygon v-if="node.kind === 'exchange'" :points="getHexagon(node)" />

            <rect v-else :x="node.x" :y="node.y" :width="node.w" :height="node.h" :rx="node.kind === 'queue' ? 8 : 12" />

            <text :x="node.x + node.w / 2" :y="node.y + (node.caption ? 19 : node.h / 2 + 4)" text-anchor="middle" class="topology-map__label" v-text="node.label" />

            <text v-if="node.caption" :x="node.x + node.w / 2" :y="node.y + 34" text-anchor="middle" class="topology-map__caption" v-text="node.caption" />
          </g>
        </template>
      </svg>
    </div>

    <div class="topology-map__legend">
      <template v-for="item in view.legend" :key="item.label">
        <span>
          <i :style="{ background: item.color }" />

          <span v-text="item.label" />
        </span>
      </template>
    </div>

    <div class="topology-map__panel">
      <template v-if="selectedJourney">
        <small v-text="TOPOLOGY_LABELS.journey" />

        <strong v-text="selectedJourney.title" />

        <p v-text="selectedJourney.summary" />

        <ol class="topology-map__hops">
          <template v-for="(hop, index) in selectedJourney.hops" :key="index">
            <li :style="{ borderLeftColor: hop.color }">
              <TopologyName v-if="hop.message" :model-value="hop.message" />

              <span class="topology-map__stops">
                <template v-for="(stop, position) in hop.stops" :key="position">
                  <UIcon v-if="position" name="i-lucide-arrow-right" />

                  <TopologyName :model-value="stop" />
                </template>
              </span>
            </li>
          </template>
        </ol>
      </template>

      <template v-else-if="selectedNode">
        <small v-text="TOPOLOGY_LABELS.kinds[selectedNode.kind]" />

        <strong :class="{ 'topology-map__title--mono': ['exchange', 'queue'].includes(selectedNode.kind) }" v-text="selectedNode.detail.title" />

        <p v-if="selectedNode.detail.summary" v-text="selectedNode.detail.summary" />

        <dl class="topology-map__facts">
          <template v-for="fact in selectedNode.detail.facts" :key="fact.label">
            <div v-if="fact.items.length">
              <dt v-text="fact.label" />

              <dd>
                <template v-for="(item, index) in fact.items" :key="index">
                  <TopologyName :model-value="item" />
                </template>
              </dd>
            </div>
          </template>
        </dl>

        <UButton
          v-if="selectedNode.detail.term"
          :to="localePath(getTermPath(selectedNode.detail.term.stem))"
          icon="i-lucide-book-open"
          color="neutral"
          variant="outline"
          size="xs"
          class="topology-map__term"
        >
          <span v-text="TOPOLOGY_LABELS.glossary" />
        </UButton>
      </template>

      <template v-else>
        <strong v-text="TOPOLOGY_LABELS.idle" />

        <p v-text="TOPOLOGY_LABELS.hint" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.topology-map { display: flex; flex-direction: column; gap: 12px; margin: 1.5rem 0; }

.topology-map__journeys { display: flex; flex-wrap: wrap; gap: 6px; }

.topology-map__canvas { min-width: 0; overflow-x: auto; background: var(--ui-bg); border: 1px solid var(--ui-border); border-radius: 14px; }

.topology-map__svg { display: block; width: 100%; min-width: 720px; height: auto; }

.topology-map__column { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; fill: var(--ui-text-muted); }

.topology-map__edge, .topology-map__node { transition: opacity .2s; }

.topology-map__line { fill: none; stroke: var(--mk-edge); stroke-width: 1.4; }

.topology-map__edge--hot .topology-map__line { stroke: var(--color); stroke-width: 2.6; }

.topology-map__dot { fill: var(--color); }

.topology-map__edge--dim, .topology-map__node--dim { opacity: .14; }

.topology-map__node { cursor: pointer; outline: none; }

.topology-map__node rect, .topology-map__node polygon { stroke-width: 1.5; transition: filter .2s; }

.topology-map__node--publisher rect, .topology-map__node--consumer rect { fill: var(--mk-node-service-bg); stroke: var(--mk-node-service); }

.topology-map__node--exchange polygon { fill: var(--mk-node-exchange-bg); stroke: var(--mk-node-exchange); }

.topology-map__node--queue rect { fill: var(--mk-node-queue-bg); stroke: var(--mk-node-queue); }

.topology-map__node--selected rect, .topology-map__node--selected polygon { stroke: var(--ui-primary); stroke-width: 2.6; filter: drop-shadow(0 0 7px var(--ui-primary)); }

.topology-map__node:focus-visible rect, .topology-map__node:focus-visible polygon { stroke: var(--ui-primary); stroke-width: 3; }

.topology-map__label { font-size: 13px; font-weight: 600; fill: var(--ui-text-highlighted); }

.topology-map__node--exchange .topology-map__label, .topology-map__node--queue .topology-map__label { font-family: var(--font-mono); font-size: 11.5px; }

.topology-map__caption { font-size: 10.5px; fill: var(--ui-text-muted); }

.topology-map__legend { display: flex; flex-wrap: wrap; gap: 6px 16px; color: var(--ui-text-muted); font-size: 12.5px; }

.topology-map__legend i { display: inline-block; width: 10px; height: 10px; margin-right: 5px; vertical-align: -1px; border-radius: 50%; }

.topology-map__panel { display: flex; flex-direction: column; gap: 6px; min-width: 0; min-height: 150px; padding: 14px 16px; font-size: 14px; background: var(--ui-bg); border: 1px solid var(--ui-border); border-radius: 14px; }

.topology-map__panel small { color: var(--ui-text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }

.topology-map__panel strong { font-size: 15px; }

.topology-map__panel p { margin: 0; color: var(--ui-text-muted); }

.topology-map__title--mono { font-family: var(--font-mono); }

.topology-map__facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px 16px; margin: 4px 0; }

.topology-map__facts dt { color: var(--ui-text-muted); font-size: 12px; }

.topology-map__facts dd { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; margin: 2px 0 0; font-size: 13.5px; }

.topology-map__term { align-self: flex-start; }

.topology-map__hops { display: flex; flex-direction: column; gap: 6px; margin: 4px 0 0; padding: 0; list-style: none; }

.topology-map__hops li { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: center; padding: 6px 10px; background: var(--ui-bg-muted); border-left: 3px solid var(--ui-border-accented); border-radius: 6px; }

.topology-map__stops { display: inline-flex; flex-wrap: wrap; gap: 4px; align-items: center; font-size: 13px; }

@media (prefers-reduced-motion: reduce) {
  .topology-map__edge, .topology-map__node, .topology-map__node rect, .topology-map__node polygon { transition: none; }

  .topology-map__dot { display: none; }
}
</style>
