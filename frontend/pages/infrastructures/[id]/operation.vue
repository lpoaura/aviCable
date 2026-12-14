<template>
  <NuxtLayout name="view">
    <template #map><map-search :edit-mode="true" :mode="infrastructureType" /></template>
    <v-layout full-height>
      <v-app-bar density="compact" color="blue-grey-lighten-5">
        <v-app-bar-title>
          Edition d'une opération de neutralisation
        </v-app-bar-title>
        <v-app-bar-nav-icon>
          <v-btn density="compact" icon="mdi-close" @click="router.push(`/infrastructures/${infrastructureId}`)" />
        </v-app-bar-nav-icon>
      </v-app-bar>
      <v-main scrollable>
        <v-container>
          <form-operation />
        </v-container>
      </v-main>
    </v-layout>

  </NuxtLayout>
</template>



<script setup>

definePageMeta({
  middleware: 'auth',
})


useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} - Operation edit on Infrastructure ${route.params.id}` : 'Operation edit';
  }
})


const cablesStore = useCablesStore()
const coordinatesStore = useCoordinatesStore()

const route = useRoute()
const router = useRouter()
const infrastructureId = computed(() => route.params.id)
const infrastructureType = computed(() => {
  const type = route.query.type
  const str = Array.isArray(type) ? type[0] : type
  return typeof str === 'string' ? str.toLowerCase() : ''
})

onMounted(async () => {
  const infrastructure = await api.get(`/api/v1/cables/infrastructures/${infrastructureId.value}/`)
  cablesStore.setFormInfrastructureId(infrastructureId.value)
  cablesStore.setFormInfrastructure(infrastructure)
  coordinatesStore.setSelectedFeature(infrastructure)
})

</script>
