<script setup lang="ts">
import { computed, createError, useAsyncData } from '#imports';

const props = defineProps({
  lifecycle: { required: true, type: String }, // stem of the lifecycle in data/lifecycles
});

const { data } = await useAsyncData('docs-index', loadDocsIndex);

const lifecycle = computed(() => data.value?.lifecycles.find(item => item.stem === props.lifecycle));

const issues = computed(() => lifecycle.value && data.value ? getLifecycleIssues(lifecycle.value, data.value) : []);

if (import.meta.prerender && (!lifecycle.value || issues.value.length)) { // a broken reference fails the build; at runtime the alerts below show it
  throw createError({ fatal: true, message: `data/lifecycles/${props.lifecycle}.yml: ${lifecycle.value ? issues.value.join('; ') : 'no existe'}`, statusCode: 500 });
}
</script>

<template>
  <UAlert v-if="issues.length" color="warning" icon="i-lucide-triangle-alert" :title="ISSUE_LABELS.lifecycle" :description="issues.join(' · ')" />

  <StateMachine v-if="lifecycle" :model-value="lifecycle" />

  <UAlert v-else color="warning" icon="i-lucide-triangle-alert" :title="`Ciclo de vida no encontrado: ${props.lifecycle}`" />
</template>
