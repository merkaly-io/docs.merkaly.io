<script setup lang="ts">
import { computed, createError, useAsyncData } from '#imports';

const props = defineProps({
  topology: { required: true, type: String }, // stem of the file in data/topologies
});

const { data } = await useAsyncData('docs-index', loadDocsIndex);

const view = computed(() => {
  const topology = data.value?.topologies.find(item => item.stem === props.topology);

  return topology ? buildTopologyView(topology, data.value?.terms ?? []) : undefined;
});

if (import.meta.prerender && view.value?.issues.length) { // a broken reference fails the build; at runtime the alert below shows it
  throw createError({ fatal: true, message: `data/topologies/${props.topology}.yml: ${view.value.issues.join('; ')}`, statusCode: 500 });
}
</script>

<template>
  <UAlert v-if="view?.issues.length" color="warning" icon="i-lucide-triangle-alert" :title="TOPOLOGY_LABELS.issues" :description="view.issues.join(' · ')" />

  <TopologyMap v-if="view" :model-value="view" />

  <UAlert v-else color="warning" icon="i-lucide-triangle-alert" :title="`Topología no encontrada: ${props.topology}`" />
</template>
