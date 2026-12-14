<template>
  <div class="fill-height">
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="12" md="6">
            <v-select
v-model="specie" clearable :label="$t('mortality.specie')" :items="speciesList" item-title="state"
              item-value="value" variant="outlined" density="compact" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
v-model="search" :label="$t('Search')" prepend-inner-icon="mdi-magnify" single-line
              variant="outlined" hide-details density="compact" />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-layout class="fill-height">
      <v-data-table-virtual
v-model="selected" :headers="tableHeaders" :items="observationList" item-value="id"
        :loading="mortalityStore.mortalityDataLoadingStatus" :loading-text="$t('loading')" :search="search"
        :items-per-page="-1" fixed-header class="elevation-1 fill-height" height="200" density="compact"
        :row-props="colorRowItem" @click:row="handleRowClick">
        <template #item.id="{ value, item }">
          <v-chip prepend-icon="mdi-eye-circle-outline" color="primary" link @click.stop="showDetail(item)">
            {{ value }}
          </v-chip>
        </template>
        <template #item.properties.death_cause.label="{ value, item }">
          <v-chip>
            <v-icon color="red">
              {{ deathCauseIcons[item.properties?.death_cause.code] || 'mdi-help' }}
            </v-icon> {{ value }}
          </v-chip>
        </template>
        <template #item.properties.species.vernacular_name="{ value, item }">
          <span :class="item.properties.count > 0 ? 'text-red-lighten-1 font-weight-bold' : 'text-grey-lighten-1'">{{
            item.properties.count || 'x' }}</span> <strong>{{ value }}</strong><br>
          <i>{{ item.properties.species.scientific_name }} </i>
        </template>
      </v-data-table-virtual>
    </v-layout>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';

const router = useRouter()
const { t } = useI18n()

const search = ref('')
const selected = ref([])
const specie = ref(null)

const deathCauseIcons = {
  COD_EL: 'mdi-lightning-bolt',
  COD_IM: 'mdi-star',
  COD_UNKNOWN: 'mdi-help'
}

const tableHeaders = reactive([
  { title: t('app.id'), align: 'start', sortable: true, key: 'id' },
  { title: t('mortality.specie'), align: 'start', sortable: true, key: 'properties.species.vernacular_name' },
  { title: t('date'), align: 'center', sortable: true, key: 'properties.date' },
  { title: t('mortality.cause'), align: 'center', sortable: true, key: 'properties.death_cause.label' },
])

const mortalityStore = useMortalityStore()
const coordinatesStore = useCoordinatesStore()

const { selectedFeature } = storeToRefs(coordinatesStore)

const speciesList = computed(() => mortalityStore.getMortalitySpecies.map(i => { return { state: i.vernacular_name, value: i.id } }))
const observationList = computed(() => {
  return specie.value !== null ? mortalityStore.getMortalityFeatures.filter(i => i.properties?.species.id == specie.value) : mortalityStore.getMortalityFeatures
})

const showDetail = (rowItem) => {
  const id = rowItem?.id
  if (id) {
    router.push(`/mortality/${id}`)
  }
}

const handleRowClick = (_, object) => {
  coordinatesStore.setSelectedFeature(object.item)
}

const colorRowItem = (item) => {
  if (item.item.id === selectedFeature.value?.id) {
    return { class: 'bg-light-blue-lighten-5' };
  }
  return {}
}
</script>

<style>
.v-data-table .v-data-table__wrapper {
  overflow: unset;
}
</style>
