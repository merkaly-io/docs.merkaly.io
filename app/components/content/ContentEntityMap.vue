<script setup lang="ts">
import { computed, createError, useAsyncData } from '#imports';

const props = defineProps({
  domain: { required: true, type: String }, // stem of the file in data/entities
});

const { data } = await useAsyncData('docs-index', loadDocsIndex);

const map = computed(() => data.value?.entities.find(item => item.stem === props.domain));

const issues = computed(() => map.value && data.value ? getEntityMapIssues(map.value, data.value) : []);

if (import.meta.prerender && (!map.value || issues.value.length)) { // a broken reference fails the build; at runtime the alerts below show it
  throw createError({ fatal: true, message: `data/entities/${props.domain}.yml: ${map.value ? issues.value.join('; ') : 'no existe'}`, statusCode: 500 });
}
</script>

<template>
  <UAlert v-if="issues.length" color="warning" icon="i-lucide-triangle-alert" :title="ISSUE_LABELS.entities" :description="issues.join(' · ')" />

  <EntityMap v-if="map" :model-value="map" />

  <UAlert v-else color="warning" icon="i-lucide-triangle-alert" :title="`Mapa de entidades no encontrado: ${props.domain}`" />
</template>
