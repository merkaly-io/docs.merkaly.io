<script setup lang="ts">
import { computed, useAsyncData } from '#imports';

const props = defineProps({
  topology: { required: true, type: String }, // stem of the file in data/topologies
});

const { data } = await useAsyncData('docs-index', loadDocsIndex);

const view = computed(() => {
  const topology = data.value?.topologies.find(item => item.stem === props.topology);

  return topology ? buildTopologyView(topology, data.value?.terms ?? []) : undefined;
});
</script>

<template>
  <ProseTable v-if="view">
    <ProseThead>
      <ProseTr>
        <template v-for="heading in TOPOLOGY_LABELS.tables.exchanges" :key="heading">
          <ProseTh>
            <span v-text="heading" />
          </ProseTh>
        </template>
      </ProseTr>
    </ProseThead>

    <ProseTbody>
      <template v-for="row in view.exchangeRows" :key="row.exchange.text">
        <ProseTr>
          <ProseTd>
            <TopologyName :model-value="row.exchange" />
          </ProseTd>

          <ProseTd>
            <span v-text="row.note ? `${row.owner}. ${row.note}` : row.owner" />
          </ProseTd>

          <ProseTd>
            <span v-text="row.publishers" />
          </ProseTd>

          <ProseTd>
            <div class="content-topology__names">
              <template v-for="item in row.queues" :key="item.text">
                <TopologyName :model-value="item" />
              </template>
            </div>
          </ProseTd>
        </ProseTr>
      </template>
    </ProseTbody>
  </ProseTable>

  <UAlert v-else color="warning" icon="i-lucide-triangle-alert" :title="`Topología no encontrada: ${props.topology}`" />
</template>

<style scoped>
.content-topology__names { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
</style>
