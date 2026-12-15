<script setup lang="ts">
import { computed, createError, useAsyncData } from '#imports';

const props = defineProps({
  autoplay: { default: false, type: Boolean },
  flow: { required: true, type: String }, // stem of the flow in data/flows
});

const { data } = await useAsyncData('docs-index', loadDocsIndex);

const flow = computed(() => data.value?.flows.find(item => item.stem === props.flow));

const issues = computed(() => flow.value && data.value ? getFlowIssues(flow.value, data.value) : []);

const view = computed(() => {
  const map = data.value?.maps.find(item => item.stem === flow.value?.map);

  return flow.value && map ? buildFlowView(flow.value, map) : undefined;
});

if (import.meta.prerender && (!flow.value || issues.value.length)) { // a broken reference fails the build; at runtime the alerts below show it
  throw createError({ fatal: true, message: `data/flows/${props.flow}.yml: ${flow.value ? issues.value.join('; ') : 'no existe'}`, statusCode: 500 });
}
</script>

<template>
  <UAlert v-if="issues.length" color="warning" icon="i-lucide-triangle-alert" :title="ISSUE_LABELS.flow" :description="issues.join(' · ')" />

  <FlowPlayer v-if="view" :model-value="view" :autoplay="props.autoplay" />

  <UAlert v-else color="warning" icon="i-lucide-triangle-alert" :title="`Flujo no encontrado: ${props.flow}`" />
</template>
