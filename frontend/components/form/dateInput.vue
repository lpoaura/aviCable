<template>
  <v-text-field
    v-model="formDate"
    :label="label"
    prepend-inner-icon="mdi-calendar"
    prepend-icon=""
    variant="solo"
    density="compact"
    type="date"
    :rules="rules"
    :max="maxDate"
    @change="updateDate"
  />
</template>

<script setup lang="ts">

const { label, rules } = defineProps({
  label: {
    type: String,
    required: true,
    default: "Date",
  },
  rules: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const cablesStore = useCablesStore();

const toDateString = (d: Date | string | number): string => {
  const date = d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

const formDate = ref(toDateString(cablesStore.getFormDate));
const maxDate = new Date().toISOString().split('T')[0];

// Met à jour la date dans le store et émet l'événement pour le parent
const updateDate = () => {
  const date = formDate.value ? new Date(formDate.value) : new Date();
  cablesStore.setFormDate(date);
  emit('update:modelValue', date);
};

// Regarde les changements dans le store et met à jour formDate
watch(
  () => cablesStore.getFormDate,
  (newDate) => {
    console.debug('watch cablesStore.getFormDate', newDate)
    formDate.value = toDateString(newDate);
  }
);

watch(
  () => formDate.value,
  (newDate) => {
    console.debug('watch formDate', newDate)
    if (!newDate) return;
    const date = new Date(newDate);
    cablesStore.setFormDate(isNaN(date.getTime()) ? new Date() : date);
  }
);

onMounted(() => {
  if (!cablesStore.getFormDate) {
    cablesStore.setFormDate(new Date())
  }
})

</script>
