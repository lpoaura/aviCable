<template>
  <v-card elevation="0" class="fill-height">
    <v-form ref="form" v-model="formValid">
      <v-card-text>
        <v-row>
          <v-container>
            <v-card title="Infos" prepend-icon="mdi-information-outline">
              <v-container>
                <v-row>
                  <v-col cols="12" class="text-left">
                    <strong>{{ $t('forms.general') }}</strong>
                  </v-col>
                  <v-col cols="12" md="6">
                    <form-date-input :rules="[rules.required]" label="Date de visite" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field ref="author" v-model="mortalityData.author" :label="$t('mortality.observer')"
                      type="string" :placeholder="$t('mortality.observer')" hide-spin-buttons :rules="[rules.required]"
                      required variant="solo" density="compact" />
                  </v-col>
                  <v-col cols="12">
                    <v-autocomplete v-model="mortalityData.species_id" v-model:search="speciesSearch"
                      :loading="isLoading" :items="specieSearchEntries" item-title="vernacular_name" item-value="id"
                      label="Espèce" clearable auto-select-first :rules="[rules.required]" required variant="solo"
                      density="compact" hide-no-data hide-details :placeholder="$t('Start typing to Search')" />
                  </v-col>
                  <v-col cols="12" md="6">
                    <v-text-field v-model="mortalityData.count" type="number" :label="$t('mortality.count')"
                      :placeholder="$t('mortality.count')" variant="solo" density="compact" min="0" max="100"/>

                  </v-col>

                  <v-col cols="12" md="6">
                    <v-select v-model="mortalityData.death_cause_id" :items="nomenclaturesStore.deathCauseItems"
                      item-title="label" item-value="id" :rules="[rules.required]" required
                      label="Cause de la mortalité" variant="solo" density="compact" />
                  </v-col>
                  <v-col cols="12">
                    <v-text-field ref="infrstr"
                      :value="mortalityInfrastructure?.properties ? `#${mortalityInfrastructure?.properties.id} ${mortalityInfrastructure?.resourcetype} ${mortalityInfrastructure?.properties.network_type.label}` : ''"
                      label="support/ligne concerné" type="string" placeholder="support/ligne concerné"
                      hide-spin-buttons variant="solo" density="compact" readonly focused
                      :messages="t('Cliquez sur la carte')">
                      <template #append>
                        <v-btn color="info" :disabled="mortalityGetInfrastructure"
                          @click="mortalityGetInfrastructure = !mortalityGetInfrastructure">{{ t('attachInfrastructure')
                          }}</v-btn>
                      </template>
                    </v-text-field>
                  </v-col>
                  <v-col cols="12">
                    <v-text-field v-model="mortalityData.data_source_url" clearable clear-icon="mdi-close-circle"
                      :label="$t('mortality.dataSourceUrl')" :rules="[rules.urlRules]" variant="solo"
                      density="compact" />
                  </v-col>
                  <v-col cols="12">
                    <v-textarea v-model="mortalityData.comment" clearable clear-icon="mdi-close-circle"
                      :label="$t('remark')" :rules="[rules.textLength]" rows="2" counter="300" variant="solo"
                      density="compact" />
                    <!-- <v-input hidden v-model="mortalityData.geom" :rules="[rules.required]" /> -->
                  </v-col>
                </v-row>
              </v-container>
            </v-card>
          </v-container>
        </v-row>
        <form-images :medias="mortalityData.media" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn variant="flat" color="green"
          prepend-icon="mdi-content-save-all" @click="handleSubmit">{{
            $t('app.valid')
          }}</v-btn>
      </v-card-actions>
    </v-form>
    <!-- <pre><code>{{ mortalityData }}</code></pre> -->
  </v-card>
</template>

<script setup lang="ts">
import type { Geometry } from 'geojson'
import { storeToRefs } from 'pinia'
import { getLocaleDateString } from '~/helpers/formHelpers'
import type { MortalityFeature, Mortality, Species } from '~/types/mortality'
import type { CablesFeature } from '~/types/cables'

// const { mortality } = defineProps(['mortality'])
const { t } = useI18n()
const router = useRouter()
const route = useRoute()

const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const coordinatesStore = useCoordinatesStore()
const nomenclaturesStore = useNomenclaturesStore()
const cablesStore = useCablesStore()
// Species Autocomplete data


const mediaStore = useMediaStore()
const isLoading = ref(false)
const speciesSearch = ref(null)
const specieSearchEntries = ref<Species[]>([])


const form = ref()
const formValid = ref(true)
const formDate = ref(new Date(Date.now() - new Date().getTimezoneOffset() * 60000))

const mortalityId = computed(() => route.query.id_mortality)

const mortalityData = reactive<Mortality>({
  date: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .substr(0, 10),
  author: authStore.userInfo?.full_name ?? authStore.userInfo?.username ?? null,
  species_id: null, // null,
  infrstr_id: null,
  count: 1,
  death_cause_id: null,
  data_source: null,
  data_source_url: null,
  comment: null,
  geom: null as Geometry | null,
})

// rules for form validation
const rules = reactive({
  required: (v: string | number) => !!v || t('valid.required'),
  requiredOrNotValid: (v: string | number) => v === 0 || !!v || t('valid.required_or_not_valid'),
  latRange: (v: number) => (v >= 40 && v <= 52) || `${t('valid.range')}40 : 52`,
  lngRange: (v: number) => (v >= -20 && v <= 20) || `${t('valid.range')}-20 : 20`,
  textLength: (v: string) => (v || '').length <= 300 || `${t('valid.length')}: 300`,
  urlRules: (v: string) => !v || /^(ftp|http|https):\/\/[^ "]+$/.test(v) || 'Must be a valid URL (http://, https://, ftp://)',
})

const { newGeoJSONObject, mortalityInfrastructure, mortalityGetInfrastructure, selectedFeature } = storeToRefs(coordinatesStore)

watch(formDate.value, (newVal, _oldVal) => cablesStore.setFormDate(newVal))

watch(mortalityInfrastructure, (val) => {
  if (val) {
    mortalityData.infrstr_id = mortalityInfrastructure.value?.properties?.id
  }
})

// watch(newGeoJSONObject, (val) => {
//   if (val) {
//     mortalityData.geom = newGeoJSONObject.value.geometry
//   }
// })

watch(() => cablesStore.getFormDate, (newDate) => {
  mortalityData.date = getLocaleDateString(newDate)
})

watch(speciesSearch, async (val) => {
  val && val !== mortalityData.species_id && speciesSelection(val)
})

const speciesSelection = async (value: string) => {
  isLoading.value = true
  const data = await api.get<Species[]>(`/api/v1/species/?search=${value}`)
  specieSearchEntries.value = data
  isLoading.value = false
}




const createData = async () => {
  mortalityData.date = cablesStore.getFormDate?.toISOString().substring(0, 10)
  mortalityData.media_id = await createMedias()
  mortalityData.geom = newGeoJSONObject.value.geometry || mortalityData.geom
  mortalityData.count = mortalityData.count === "" || mortalityData.count === null ? null : Number(mortalityData.count)
  const url = mortalityId.value ? `/api/v1/mortality/${mortalityId.value}/` : '/api/v1/mortality/'
  try {
    const data = mortalityId.value ? await api.put<MortalityFeature>(url, mortalityData) : await api.post(url, mortalityData)
    console.debug('newDiagData', data)
    notificationStore.setInfo({
      type: 'success',
      msg: 'Donnée de mortalité créée'
    })
    mediaStore.resetMedias()
    mortalityInfrastructure.value = null
    return data
  } catch (error) {
    if (error instanceof Error) {
      notificationStore.setInfo({
        type: 'error',
        msg: `${error.message}`
      })
    }
    else {
      notificationStore.setInfo({
        type: 'error',
        msg: `${error}`
      })
    }
  }
}




const handleSubmit = async () => {
  const { valid } = await form.value.validate()

  if (!valid) {
    notificationStore.setInfo({
      type: 'warning',
      msg: 'Veuillez remplir tous les champs obligatoires'
    })
    return
  }
  console.log('newGeoJSONObject',newGeoJSONObject, newGeoJSONObject.value, !newGeoJSONObject.value)
  if (!newGeoJSONObject.value) {
    notificationStore.setInfo({
      type: 'warning',
      msg: 'Veuillez sélectionner un point sur la carte'
    })
    return
  }

  await submit()
}

const submit = async () => {
  const data = await createData()
  console.debug('submit', data)
  if (data?.id) {
    router.push(`/mortality/${data.id}`)
  }
}

const initData = async () => {
  if (mortalityId.value) {
    const data = await api.get<MortalityFeature>(`/api/v1/mortality/${mortalityId.value}/`)
    if (data) {
      const date = data.properties.date ? new Date(data.properties.date) : new Date()
      cablesStore.setFormDate(date)
      mediaStore.medias = data.properties.media
      specieSearchEntries.value = [data.properties.species,]
      const mortalitydata = {
        id: data.id,
        date: data.properties.date,
        author: data.properties.author,
        species_id: data.properties.species?.id, // null,
        infrstr_id: data.properties.infrstr?.id,
        count: data.properties.count,
        death_cause_id: data.properties.death_cause.id,
        data_source: data.properties.data_source,
        data_source_url: data.properties.data_source_url,
        comment: data.properties.comment,
        geom: data.geometry,
      }
      Object.assign(mortalityData, mortalitydata)
      const infrstr = data.properties.infrstr
      if (infrstr && typeof infrstr === 'object') {
        mortalityInfrastructure.value = {
          type: 'Feature',
          geometry: data.geometry,
          properties: {
            id: infrstr.id,
            network_type: infrstr.network_type,
          },
          resourcetype: data.properties.resourcetype ?? undefined,
        } as CablesFeature
      }
      coordinatesStore.setSelectedFeature(data)
    }
  }
  // const opData = null
}

const createMedias = async () => {
  return mediaStore.postMedias()
  // const images = mediaStore.postMedias()
  // return images
}

onMounted(() => {
  if (!mortalityId.value && !mortalityData.author) {
    mortalityData.author = authStore.userInfo?.full_name ?? authStore.userInfo?.username ?? null
  }
  initData()
})

onUnmounted(() => {
  mediaStore.resetMedias()
})

</script>
