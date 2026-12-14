<template>
  <v-card elevation="0" class="fill-height">
    <v-stepper v-model="step" :items="stepperItems" fill-height hide-actions>
      <template #item.1>
        <form-infrastructure :infrastructure-type="infrastructureType" @next-step="nextStep" />
      </template>
      <template #item.2>
        <form-diagnosis :infrastructure-type="infrastructureType" />
      </template>
    </v-stepper>
  </v-card>
</template>

<script setup lang="ts">
const step = ref(1)

const route = useRoute()
const nextStep = () => {
  step.value++;
}

const stepperItems = [
  { title: 'Support', value: 1 },
  { title: 'Diagnostic', value: 2 },
]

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
