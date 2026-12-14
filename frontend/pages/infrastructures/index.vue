<template>
  <NuxtLayout name="view">
    <template #map><map-search :edit-mode="true" :mode="infrastructureType?.toLowerCase()" /></template>
    <form-global-infrastructure />
  </NuxtLayout>
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: 'auth',
})

const route=useRoute()

useHead({
  title: `aviCable - Edit`,
  meta: [
    { name: 'description', content: 'Edit infrastructure' }
  ],
})
const infrastructureType = computed(() => {
  const type = route.query.type
  if (Array.isArray(type)) return type[0] || ''
  return typeof type === 'string' ? type : ''
})
</script>
