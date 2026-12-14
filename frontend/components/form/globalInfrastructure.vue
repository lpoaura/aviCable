<template>
  <v-card elevation="0" class="fill-height">
    <form-infrastructure v-if="step === 1" :infrastructure-type="infrastructureType" @next-step="nextStep" />
    <form-diagnosis v-else :infrastructure-type="infrastructureType" />
  </v-card>
</template>

<script setup lang="ts">
const step = ref(1)

const route = useRoute()
const nextStep = () => {
  step.value++;
}

const infrastructureType = computed(() => {
  const type = route.query.type
  if (Array.isArray(type)) return type[0] || ''
  return typeof type === 'string' ? type : ''
})
</script>

<style>
.required label::after {
  content: "*";
}
</style>
