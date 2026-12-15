<template>
  <v-layout full-height>
    <v-main>
      <v-tabs v-model="tab" grow elevation="0" class="border-b">
        <v-tab value="#infra" color="primary">
          <v-badge color="info" :content="countInfstr || '-'" floating>
            <span class="d-flex align-center gap-2">
              <v-progress-circular v-if="infstrDataLoadingStatus" indeterminate size="16" width="2" class="mr-1" />
              {{ $t('display.infrastructures') }}
            </span>
          </v-badge>
        </v-tab>
        <v-tab value="#mortality" color="primary">
          <v-badge color="error" :content="countMortality || '-'" floating>
            <span class="d-flex align-center gap-2">
              <v-progress-circular v-if="mortalityDataLoadingStatus" indeterminate size="16" width="2" class="mr-1" />
              {{ $t('display.mortalityCases') }}
            </span>
          </v-badge>
        </v-tab>
      </v-tabs>

      <v-window v-model="tab" class="fill-height">
        <v-window-item value="#infra" class="fill-height">
          <data-display-infrastructure />
        </v-window-item>
        <v-window-item value="#mortality" class="fill-height">
          <data-display-mortality />
        </v-window-item>
      </v-window>
    </v-main>
  </v-layout>
</template>
<script setup>
import { storeToRefs } from 'pinia';
import { ref } from 'vue'
const tab = ref('#infra')

const route = useRoute()
const router = useRouter()
const cableStore = useCablesStore()
const mortalityStore = useMortalityStore()

const { countInfstr, infstrDataLoadingStatus } = storeToRefs(cableStore)
const { countMortality, mortalityDataLoadingStatus } = storeToRefs(mortalityStore)

watch(tab, (value) => {
  if (route.path === '/search' && route.hash !== value) {
    router.replace({ path: '/search', hash: value })
  }
})

onMounted(() => {
  if (route.path === '/search' && route.hash !== tab.value) {
    router.replace({ path: '/search', hash: tab.value })
  }
})
</script>
