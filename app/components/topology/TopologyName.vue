<script setup lang="ts">
import type { PropType } from 'vue';
import type { TopologyItem } from '~/utils/topology.view';

const item = defineModel({ required: true, type: Object as PropType<TopologyItem> });
</script>

<template>
  <GlossaryTermBadge v-if="item.term" :model-value="item.term" />

  <code v-else-if="item.mono" class="topology-name" v-text="item.text" />

  <span v-else v-text="item.text" />
</template>

<style scoped>
.topology-name { font-family: var(--font-mono); font-size: 12.5px; }
</style>
