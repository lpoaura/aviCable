<template>
  <l-map id="map" ref="searchMap" class="d-flex" :zoom="zoom" :center="center" :prefer-canvas="true" @ready="hookUpDraw"
    @zoom="getBbox" @moveend="getBbox">
    <template v-if="mapReady">
      <l-tile-layer v-for="baseLayer in baseLayers" :key="baseLayer.id" :name="baseLayer.name" :url="baseLayer.url"
        :visible="isBaseLayerVisible(baseLayer)" :attribution="baseLayer.attribution"
        :layer-type="baseLayer.layer_type" />
      <template v-if="otherNetworksLayersReady">
        <l-geo-json v-for="(layer, index) in validInfrastructuresLayers" :key='index' :geojson="layer.data"
          :ref="layer.ref" :options="layer.options(layer.data)" :options-style="layer.optionsStyle" :name="layer.name"
          layer-type="overlay" :visible="isOverlayVisible(layer.name, true)"
          @ready="infrastructureLayersReady = true" />
      </template>
      <template v-if="infrastructureLayersReady">
        <l-geo-json v-for="(layer, index) in validOperatedInfrastructuresLayers" :key='index' :geojson="layer.data"
          :ref="layer.ref" :options="layer.options(layer.data)" :options-style="layer.optionsStyle" :name="layer.name"
          layer-type="overlay" :visible="isOverlayVisible(layer.name, true)" />
      </template>
      <l-geo-json v-if="municipalities && !(Object.keys(municipalities).length === 0)" name="Communes"
        layer-type="overlay" ref="municipalitiesLayer" :geojson="municipalities"
        :options-style="municipalitiesOptionsStyle" :visible="isOverlayVisible('Communes', municipalitiesVisible)" />
      <l-geo-json v-for="(layer, index) in validOtherNetworksLayers" :key='index' :geojson="layer.data" :ref="layer.ref"
        :options="layer.options(layer.data)" :options-style="layer.optionsStyle" :name="layer.name" layer-type='overlay'
        @ready="otherNetworksLayersReady = true" :visible="isOverlayVisible(layer.name, layer.visible)" />
      <l-geo-json v-if="isValidFeatureCollection(mortalityData)" name="Mortalité" layer-type="overlay" ref="mortality"
        :geojson="mortalityData" :options="mortalityGeoJsonOptions()" :visible="isOverlayVisible('Mortalité', true)" />
      <l-geo-json v-if="bufferedSelectedFeature" :geojson="bufferedSelectedFeature"
        :options-style="bufferedSelectedFeatureGeoJsonOptionsStyle" />
      <l-geo-json v-if="bufferedMortalityInfrastructure" :geojson="bufferedMortalityInfrastructure"
        :options-style="bufferedMortalityInfrastructureGeoJsonOptionsStyle" />
      <l-control-scale position="bottomleft" />
      <l-control v-if="zoom < 10" class="leaflet-control" position="bottomleft">
        <v-alert density="compact" type="warning" title="Information" text="Zoomez pour
        afficher
        les données" />
      </l-control>
      <l-control-layers position="topright" />
      <l-control position="bottomleft" class="attribution-control">
        <div class="attribution-text">
          <a href="https://leafletjs.com" target="_blank">Leaflet</a> |
          <span v-if="getCurrentBaseLayer">© {{ getCurrentBaseLayerAttribution }}</span>
        </div>
      </l-control>
      <l-control position="topright" class="legend-control-container">
        <v-card
          v-if="mapReady && showLegend && legendGroups.length > 0"
          class="legend-panel"
        >
          <v-card-title class="pa-2 legend-header d-flex align-center justify-space-between">
            <span>Légende</span>
            <v-btn
              icon="mdi-close"
              density="compact"
              variant="text"
              size="small"
              @click="showLegend = false"
            />
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-4 legend-scrollable">
            <LegendContent
              :legendGroups="legendGroups"
              :visibleOverlays="visibleOverlays"
            />
          </v-card-text>
        </v-card>
      </l-control>
    </template>
  </l-map>

  <!-- Contrôles en bas à droite -->
  <div class="map-bottom-controls">
    <div class="actions-stack">
      <utils-map-actions-menu v-if="!editMode" />
      <v-btn
        v-if="mapReady && legendGroups.length > 0"
        class="legend-toggle-fab"
        icon="mdi-information-outline"
        @click="showLegend = !showLegend"
        size="large"
        fab
        :class="{ 'active': showLegend }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import leaflet from 'leaflet'
import { storeToRefs } from 'pinia';
import "leaflet.locatecontrol"
import { OpenStreetMapProvider, GeoSearchControl } from "leaflet-geosearch"
import { LMap, LTileLayer, LGeoJson, LControlLayers, LControl, LControlScale } from "@vue-leaflet/vue-leaflet";
import LegendContent from './LegendContent.vue';
import buffer from '@turf/buffer'
import type { BBox, Feature, FeatureCollection, GeometryObject } from "geojson"
import type { StoreGeneric } from "pinia"
import type { Layer, Map, LatLng, LatLngBounds, LayerEvent } from "leaflet";
import { computed, ref, type Ref } from 'vue';
import type { MortalityFeature } from '~/types/mortality';
import type { CablesFeature, NetworkFeatureCollection, NetworkFeature, NewLayerType } from '~/types/cables';
// import 'leaflet.control.layers.tree';
await import("@geoman-io/leaflet-geoman-free");
import { useDisplay } from 'vuetify'


// Props
const { editMode, mode } = defineProps({
  editMode: Boolean,
  mode: { type: String, default: null },
})


// Stores
const cableStore: StoreGeneric = useCablesStore()
const mortalityStore: StoreGeneric = useMortalityStore()
const mapLayersStore: StoreGeneric = useMapLayersStore()
const coordinatesStore: StoreGeneric = useCoordinatesStore()
const globalStore: StoreGeneric = useGlobalStore()
const geoAreasStore: StoreGeneric = useGeoAreasStore()
// Data
const searchMap: Ref<Map | null> = ref(null)
const mapObject: Ref<typeof LMap | null> = ref(null)
// const createLayer: Reactive<NewLayerType> = reactive({} as NewLayerType)
const createLayer: Ref<NewLayerType | null> = ref(null)
//const createLayer: Reactive<Layer> = reactive({} as Layer)
const mapReady: Ref<boolean> = ref(false)
const showLegend: Ref<boolean> = ref(false)
const router = useRouter()
const { mobile } = useDisplay()
const externalSourceDataZoomTreshold = 13
const infrastructureLayersReady: Ref<boolean> = ref(false)
const otherNetworksLayersReady: Ref<boolean> = ref(false)
const bufferedSelectedFeature: Ref<Feature<GeometryObject> | undefined> = ref(undefined)
const bufferedMortalityInfrastructure: Ref<Feature<GeometryObject> | undefined> = ref(undefined)
// const rteIsVisible = ref(false)

const {
  zoom,
  center,
  bbox,
  selectedFeature,
  newGeoJSONObject,
  mortalityGetInfrastructure,
  mortalityInfrastructure,
} = storeToRefs(coordinatesStore)
const {
  infstrData,
  infstrDataLoadingStatus,
  pointData,
  opData,
  operatedPointData,
  lineStringData,
  operatedLineStringData,
  enedisInfrastructure,
  // rteInfrastructure,
} = storeToRefs(cableStore)
const { mortalityData } = storeToRefs(mortalityStore)
const { baseLayers, selectedBaseLayerId, visibleOverlays } = storeToRefs(mapLayersStore)
const { refreshData } = storeToRefs(globalStore)
const { municipalities, municipalitiesVisible } = storeToRefs(geoAreasStore)

// Légende
type LegendItem = {
  name: string
  type: 'point' | 'line' | 'polygon'
  color?: string
  fillColor?: string
  strokeColor?: string
  weight?: number
  dashArray?: string
  opacity?: number
  fillOpacity?: number
  description?: string
}

type LegendGroup = {
  name: string
  type: 'layer'
  isVisible: boolean
  items: LegendItem[]
}

const legendGroups = computed((): LegendGroup[] => {
  const groups: LegendGroup[] = []

  // Lignes électriques
  const showLines = isOverlayVisible('Lignes', true)
  const linesItems: LegendItem[] = []

  // Couche principale des lignes
  linesItems.push({
    name: 'Lignes',
    type: 'line',
    color: 'grey',
    weight: 5,
    description: 'Lignes électriques non évaluées'
  })

  // Lignes neutralisées
  linesItems.push({
    name: 'Lignes neutralisées',
    type: 'line',
    color: '#00ff00',
    weight: 2,
    description: 'Lignes neutralisées'
  })

  // Légende des risques pour les lignes
  linesItems.push({
    name: 'Faible risque',
    type: 'line',
    color: 'blue',
    weight: 5,
    description: 'Lignes à faible risque'
  })
  linesItems.push({
    name: 'Risque moyen',
    type: 'line',
    color: 'orange',
    weight: 5,
    description: 'Lignes à risque moyen'
  })
  linesItems.push({
    name: 'Risque élevé',
    type: 'line',
    color: 'red',
    weight: 5,
    description: 'Lignes à risque élevé'
  })

  groups.push({
    name: 'Lignes électriques',
    type: 'layer',
    isVisible: showLines,
    items: linesItems
  })

  // Supports
  const showSupports = isOverlayVisible('Supports', true)
  const supportsItems: LegendItem[] = []

  supportsItems.push({
    name: 'Supports',
    type: 'point',
    fillColor: 'grey',
    strokeColor: 'grey',
    weight: 0.5,
    description: 'Supports électriques non évalués'
  })

  // Supports neutralisés
  supportsItems.push({
    name: 'Supports neutralisés',
    type: 'point',
    fillColor: '#00ff00',
    weight: 0.5,
    strokeColor: '#00ff00',
    description: 'Supports neutralisés'
  })

  // Légende des risques pour les supports
  supportsItems.push({
    name: 'Faible attractivité',
    type: 'point',
    fillColor: 'blue',
    description: 'Supports à faible attractivité'
  })
  supportsItems.push({
    name: 'Attractivité moyenne',
    type: 'point',
    fillColor: 'orange',
    description: 'Supports à attractivité moyenne'
  })
  supportsItems.push({
    name: 'Forte attractivité',
    type: 'point',
    fillColor: 'red',
    description: 'Supports à forte attractivité'
  })

  groups.push({
    name: 'Supports',
    type: 'layer',
    isVisible: showSupports,
    items: supportsItems
  })

  // Mortalité
  const showMortality = isOverlayVisible('Mortalité', true)
  const mortalityItems: LegendItem[] = []

  mortalityItems.push({
    name: 'Mortalité',
    type: 'point',
    fillColor: 'red',
    description: 'Points de mortalité'
  })

  groups.push({
    name: 'Mortalité',
    type: 'layer',
    isVisible: showMortality,
    items: mortalityItems
  })

  // Communes
  const showMunicipalities = isOverlayVisible('Communes', municipalitiesVisible.value)
  const municipalitiesItems: LegendItem[] = []

  municipalitiesItems.push({
    name: 'Communes',
    type: 'polygon',
    color: '#333',
    fillColor: '#000',
    weight: 1,
    opacity: 0.7,
    fillOpacity: 0,
    description: 'Limites des communes'
  })

  groups.push({
    name: 'Communes',
    type: 'layer',
    isVisible: showMunicipalities,
    items: municipalitiesItems
  })

  // Réseaux externes
  const showEnedis = isOverlayVisible('Réseau ENEDIS', true)
  const externalItems: LegendItem[] = []

  externalItems.push({
    name: 'Réseau ENEDIS',
    type: 'line',
    color: 'rgba(46,125,50,1)',
    weight: 1.5,
    dashArray: '3, 7, 3, 7',
    description: 'Infrastructure ENEDIS'
  })

  groups.push({
    name: 'Réseaux externes',
    type: 'layer',
    isVisible: showEnedis,
    items: externalItems
  })

  return groups
})

// Synchroniser municipalitiesVisible avec visibleOverlays au montage
if (municipalitiesVisible.value && visibleOverlays.value['Communes'] === undefined) {
  mapLayersStore.setOverlayVisibility('Communes', true)
}

// Initialiser visibleOverlays pour les réseaux externes
if (visibleOverlays.value['Réseau ENEDIS'] === undefined) {
  mapLayersStore.setOverlayVisibility('Réseau ENEDIS', true)
}

const iconDict: { [key: string]: string } = {
  COD_EL: 'lightning-bolt',
  COD_IM: 'star',
  COD_UNKNOWN: 'help',
}
const levelNotes: { [key: string]: number } = { 'RISK_L': 1, 'RISK_M': 2, 'RISK_H': 3 }
// const rteColor: string = '#00838F' // Vuetify cyan-darken-3
const enedisColor = (item: NetworkFeature) => item.properties.type === 'Underground' ? 'rgba(46,125,50,0.6)' : 'rgba(46,125,50,1)' // Vuetify green-darken-3
const enedisDash = (item: NetworkFeature) => item.properties.type === 'Underground' ? '3, 7, 3, 7' : '7, 3, 3, 3'

// const baseTree = [
//   {
//     label: 'Test',
//     children: [
//       { label: 'mortality', layer: 'mortality' },
//       { label: 'municipality', layer: 'municipality' },
//     ],
//   },
// ];

const infraStructureLayers = computed(() => [
  {
    data: lineStringData.value,
    options: infrastructureGeoJsonOptions,
    name: 'Lignes',
    optionsStyle: infrastructureGeoJsonOptionsStyle,
    ref: 'lines'
  },
  {
    data: pointData.value,
    options: infrastructureGeoJsonOptions,
    name: 'Supports',
    optionsStyle: null,
    ref: 'supports'
  },
])

const operatedInfraStructureLayers = computed(() => [
  {
    data: operatedPointData.value,
    options: operatedInfrastructureGeoJsonOptions,
    optionsStyle: operatedInfrastructureGeoJsonOptionsStyle,
    name: 'Supports neutralisés',
    ref: 'operated_support',
  },
  {
    data: operatedLineStringData.value,
    options: operatedInfrastructureGeoJsonOptions,
    optionsStyle: operatedInfrastructureGeoJsonOptionsStyle,
    name: 'Lignes neutralisées',
    ref: 'operated_line'
  }
])

const otherNetworksLayers = computed(() => [
  {
    visible: isOverlayVisible('Réseau ENEDIS', true),
    data: enedisInfrastructure.value,
    options: enedisInfrastructureGeoJsonOptions,
    optionsStyle: enedisInfrastructureGeoJsonOptionsStyle,
    name: 'Réseau ENEDIS',
    ref: 'hta_bt'
  },
])

const validInfrastructuresLayers = computed(() => {
  return infraStructureLayers.value.filter(layer => {
    return isValidFeatureCollection(layer.data)
  });
});

const validOperatedInfrastructuresLayers = computed(() => {
  return operatedInfraStructureLayers.value.filter(layer => {
    return isValidFeatureCollection(layer.data)
  });
});

const validOtherNetworksLayers = computed(() => {
  return otherNetworksLayers.value.filter(layer => {
    return isValidFeatureCollection(layer.data)
  });
});

const isBaseLayerVisible = (baseLayer: { id: number; default?: boolean }) => {
  if (selectedBaseLayerId.value !== null) {
    return selectedBaseLayerId.value === baseLayer.id;
  }
  return baseLayer.default;
};

const isOverlayVisible = (name: string, defaultValue: boolean = true) => {
  return visibleOverlays.value[name] ?? defaultValue;
};

const getCurrentBaseLayer = computed(() => {
  return baseLayers.value.find(layer => layer.id === selectedBaseLayerId.value);
});

const getCurrentBaseLayerAttribution = computed(() => {
  return getCurrentBaseLayer.value?.attribution || '© OpenStreetMap';
});

const infrastructurePopupContent = (feature: CablesFeature) => `
  <div>
    <h2>
      <span class="mdi ${feature.geometry.type === 'Point' ? 'mdi-transmission-tower' : 'mdi-cable-data'}"> <span class="text-disabled">${feature.properties?.id}</span> •
        </span><span id="routerLink" style="cursor: pointer">${feature.geometry.type === 'Point' ? 'Poteau' : 'Tronçon'}
          ${feature.properties?.network_type?.code} </span>
    </h2>
    <button class="v-btn v-btn--slim w-100 v-theme--light bg-success v-btn--density-default v-btn--size-default v-btn--variant-flat" type="button"  id="MapInfrstrPopupLink" data-route="/infrastructure/${feature.properties.id}">
      <span class="mdi mdi-eye"> Voir la fiche
    </button>
  </div>
`

const mortalityPopupContent = (feature: MortalityFeature) => `
  <div>
    <h2>
      <span class="text-red mdi mdi-${iconDict[feature.properties?.death_cause?.code] || 'help'}">
        ${feature.properties.species?.vernacular_name || feature.properties.species?.scientific_name}
    </h2>
    <p>${feature.properties?.death_cause?.label} - ${feature.properties?.date}</p>
    <button class="v-btn v-btn--slim w-100 v-theme--light bg-success v-btn--density-default v-btn--size-default v-btn--variant-flat" type="button" id="MapMortalityPopupLink" data-route="/mortality/${feature.id}">
      Fiche mortalité
    </button>
  </div>
`

const isValidFeatureCollection = (obj: any): obj is FeatureCollection => {
  return (
    obj &&
    obj.type === "FeatureCollection" &&
    Array.isArray(obj.features) &&
    obj.features.every((feature: any) =>
      feature.type === "Feature" &&
      feature.geometry &&
      typeof feature.properties === "object"
    )
  );
}

const infrastructureOnEachFeature = (feature: CablesFeature, layer: Layer) => {
  if (!mortalityGetInfrastructure.value && !editMode) {
    if (feature.resourcetype?.endsWith('Operation')) {
      feature = infstrData.value.features.find(item => item.id = feature.properties?.infrastructure)
    }
    layer.bindPopup(infrastructurePopupContent(feature))
    layer.on('popupopen', () => {
      const id = feature?.properties?.id
      const link = document.getElementById('MapInfrstrPopupLink');
      link?.addEventListener('click', (event) => {
        event.preventDefault(); // Prevent the default anchor behavior
        if (['Point', 'Line'].includes(feature?.resourcetype) && !!id) {
          router.push(`/infrastructures/${id}`)
          if (mobile.value) globalStore.bottomSheetOpen = true
        }
      });
    });
  }
  layer.on('click', () => {
    if (mortalityGetInfrastructure.value) {
      mortalityInfrastructure.value = feature
      mortalityGetInfrastructure.value = !mortalityGetInfrastructure.value
    }
    else {
      coordinatesStore.setSelectedFeature(feature)
    }
  })

}

const mortalityOnEachFeature = (feature: MortalityFeature, layer: Layer) => {
  if (!mortalityGetInfrastructure.value) {
    layer.bindPopup(mortalityPopupContent(feature))
    layer.on('popupopen', () => {
      const id = feature?.id
      const link = document.getElementById('MapMortalityPopupLink');
      link?.addEventListener('click', (event) => {
        event.preventDefault(); // Prevent the default anchor behavior
        router.push(`/mortality/${id}`)
        if (mobile.value) globalStore.bottomSheetOpen = true
      });
    });
  }
}



// const municipalitiesOnEachFeature = (feature: Feature, layer: Layer) => {

//   // layer.bindTooltip(feature.properties?.name)
//   layer.bindTooltip("Hello", {});
// }


const infrastructureGeoJsonOptions = () => {
  return {
    onEachFeature: infrastructureOnEachFeature,
    pointToLayer: (feature: Feature, latlng: LatLng | null) => {
      if (latlng) {
        return leaflet.circleMarker(latlng, {
          radius: 6,
          fillColor: supportColor(feature),
          color: '#000',
          weight: 0.5,
          opacity: 0.5,
          fillOpacity: 0.8,
        })
      }
    }
  }
}


const operatedInfrastructureGeoJsonOptions = () => {
  return {
    onEachFeature: infrastructureOnEachFeature,
    pointToLayer: (_feature: Feature, latlng: LatLng | null) => {
      if (latlng) {
        return leaflet.circleMarker(latlng, {
          radius: 3,
          fillColor: '#00ff00',
          color: '#000',
          weight: 0,
          opacity: 1,
          fillOpacity: 0.8,
        })
      }
    }
  }
}



const mortalityGeoJsonOptions = () => {
  return {
    onEachFeature: mortalityOnEachFeature,
    pointToLayer: (feature: Feature, latlng: LatLng) => {
      if (latlng) {
        const icon = iconDict[feature.properties?.death_cause?.code] || 'help';
        const deathCaseIcon = leaflet.divIcon({
          html: `<span class="mdi mdi-${icon}"></span>`,
          iconSize: [15, 15],
          className: 'mapMarkerIcon'
        }
        );
        return leaflet.marker(latlng, { icon: deathCaseIcon });
      }
    }
  }
}


const enedisInfrastructureGeoJsonOptions = () => {
  return {
    pointToLayer: (feature: NetworkFeature, latlng: LatLng | null) => {
      if (latlng) {
        return leaflet.circleMarker(latlng, {
          radius: 2,
          fillColor: enedisColor(feature),
          color: enedisColor(feature),
          weight: 0.5,
          opacity: 0.5,
          fillOpacity: 0.8,
        })
      }
    }
  }
}



// const rteInfrastructureGeoJsonOptions = () => {
//   return {
//     pointToLayer: (_feature: Feature, latlng: LatLng | null) => {
//       if (latlng) {
//         return leaflet.circleMarker(latlng, {
//           radius: 3,
//           fillColor: rteColor,
//           color: rteColor,
//           weight: 0.5,
//           opacity: 0.5,
//           fillOpacity: 0.8,
//         })
//       }
//     }
//   }
// }


// const municipalitiesGeoJsonOptions = () => {
//   return {
//     onEachFeature: municipalitiesOnEachFeature,
//   }
// }


// Layers OptionsStyles

const infrastructureGeoJsonOptionsStyle = (feature: Feature) => {
  return {
    color: lineColor(feature),
    weight: 5,
  }
}


const operatedInfrastructureGeoJsonOptionsStyle = (feature: Feature) => {
  return {
    color: '#00ff00',
    weight: 2,
  }
}


const enedisInfrastructureGeoJsonOptionsStyle = (feature: NetworkFeature) => {
  return {
    color: enedisColor(feature),
    opacity: 1,
    weight: 1.5,
    dashArray: enedisDash(feature)
  }
}


const bufferedMortalityInfrastructureGeoJsonOptionsStyle = (_feature: Feature<GeometryObject> | undefined) => {
  const color = 'red'
  return {
    color: color,
    fillColor: color,
    weight: 2,
    opacity: 0.5,
  }
}

const bufferedSelectedFeatureGeoJsonOptionsStyle = (_feature: Feature<GeometryObject> | undefined) => {
  const color = '#03A9F4'
  return {
    color: color,
    fillColor: color,
    weight: 2,
    fillOpacity: 0.1,
  }
}

// const rteInfrastructureGeoJsonOptionsStyle = () => {
//   return {
//     color: rteColor,
//     opacity: 0.8,
//     weight: 2,
//     dashArray: '10, 10'
//   }
// }

const municipalitiesOptionsStyle = (_feature: Feature<GeometryObject> | undefined) => {
  return {
    color: '#333',
    fillColor: '#000',
    weight: 1,
    opacity: 0.7,
    fillOpacity: 0,
  }
}


// const municipalitesVisibleEvent = (visibility) => {
//   municipalitiesVisible.value = visibility;
// }
// Watchers

const displaySelectedFeature = (feature: Feature<GeometryObject>) => {
  if (!feature) return;
  const newObj = leaflet.geoJSON(feature)
  if (feature.geometry.type === 'Point') {
    mapObject.value?.setView(newObj.getBounds().getCenter(), 15)
  } else {
    mapObject.value?.fitBounds(newObj.getBounds(), { padding: [20, 20] })
  }
  if (feature.geometry) {
    bufferedSelectedFeature.value = buffer(feature, 100, { units: 'meters' })
  }
}

watch(() => selectedFeature.value, (newVal, oldVal) => {
  if (newVal && JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    displaySelectedFeature(newVal)
  }
})

function isLayer(layer: Layer): layer is Layer {
  try {
    return 'toGeoJSON' in layer;
  } catch (error: any) {
    console.error("An error Occured: ", error.message);
  }
  return false
}

watch(createLayer, (newLayer: NewLayerType | null, _oldLayer) => {
  if (newLayer && isLayer(newLayer)) {
    console.debug('set NewGeoJSONObject value')
    newGeoJSONObject.value = newLayer.toGeoJSON()
  } else {
    console.debug('Unique layer removed');
    // mapObject.value?.pm.disableDraw()
    newGeoJSONObject.value = null
    mapObject.value?.pm.addControls({
      drawMarker: mode === 'point',
      drawCircleMarker: mode === 'circle-marker',
      drawPolyline: mode === 'line',
      drawPolygon: mode === 'polygon',
      drawRectangle: mode === 'rectangle',
      drawCircle: mode === 'circle',
      editMode: false,
      removalMode: false,
      dragMode: false,
    })
  }
});

// watch(selectedFeature.value, (newVal, _oldVal) => {
//   if (newVal) {
//     bufferedSelectedFeature.value = buffer(newVal, 150, { units: 'meters' })
//   }
// })

watch(mortalityInfrastructure, (newVal, _oldVal) => {
  if (newVal) {
    bufferedMortalityInfrastructure.value = buffer(newVal, 50, { units: 'meters' })
  }
})

// const debounce = (func: Function, delay: number) => {
//   let timeout: NodeJS.Timeout | number;
//   return function (...args) {
//     const context: any = this;
//     clearTimeout(timeout);
//     timeout = setTimeout(() => func.apply(context, args), delay);
//   };
// }
const debounce = <T extends (...args: any[]) => any>(func: T, delay: number) => {
  let timeout: ReturnType<typeof setTimeout>;

  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
};

const handleBBox = debounce((bbox: BBox) => {
  cableStore.cancelRequest();
  mortalityStore.cancelRequest();
  geoAreasStore.cancelRequest();

  if (zoom.value >= 10 && bbox) {
    const params = { in_bbox: bbox }
    cableStore.getAllInfrastructureData(params);
    mortalityStore.getMortalityData(params);
    if (isOverlayVisible('Communes', municipalitiesVisible.value)) {
      geoAreasStore.getMunicipalities(params);
    }
  } else {
    infstrDataLoadingStatus.value = false;
    infstrData.value = {};
    opData.value = {};
    mortalityData.value = {} as FeatureCollection;
    municipalities.value = {} as FeatureCollection;
  }

  if (zoom.value >= externalSourceDataZoomTreshold && mapObject.value) {
    if (isOverlayVisible('Réseau ENEDIS', true)) {
      cableStore.getEnedisInfrastructure(reverseBBoxString(mapObject.value.getBounds()));
    }
    // if (isOverlayVisible('Réseau RTE', true)) {
    //   cableStore.getRteInfrastructure(reverseBBoxString(mapObject.value.getBounds()));
    // }
  } else {
    enedisInfrastructure.value = {} as NetworkFeatureCollection;
    //rteInfrastructure.value = {} as NetworkFeatureCollection;
  }

  // let overlays = {};

  // // Use map.eachLayer to generate overlays
  // mapObject.value.eachLayer((layer) => {
  //   if (layer instanceof L.Marker) {
  //     overlays["Marker"] = layer;
  //   }
  //   if (layer instanceof L.Circle) {
  //     overlays["Circle"] = layer;
  //   }
  // });

  // // Add the control layer
  // const treeControl = L.control.layers.tree(overlays, {
  //   closedSymbol: '►',
  //   openedSymbol: '▼'
  // }).addTo(mapObject.value);
}, 400);

// Watch for changes in bbox
watch(bbox, (newVal, _oldVal) => {
  handleBBox(newVal);
});

// Recharge les communes quand la couche est activée
watch(() => visibleOverlays.value['Communes'] ?? municipalitiesVisible.value, (visible) => {
  if (visible) {
    handleBBox(bbox.value)
  }
})

// Recharge les réseaux externes quand leur couche est activée
watch(
  () => ['Réseau ENEDIS', 'Réseau RTE'].map((name) => visibleOverlays.value[name] ?? false),
  (visibility, oldVisibility) => {
    if (visibility.some((visible, i) => visible && !oldVisibility?.[i])) {
      handleBBox(bbox.value)
    }
  }
)


watch(refreshData, (newVal, _oldVal) => {
  console.debug('watch refreshData', newVal, newVal.value)
  if (newVal == true) {
    handleBBox(bbox.value)
    refreshData.value = false
  }
})

// helpers functions
const getBbox = () => {
  if (mapObject.value) {
    zoom.value = mapObject.value.getZoom()
    center.value = mapObject.value.getCenter()
    bbox.value = mapObject.value.getBounds().toBBoxString()
  }
}


const hookUpDraw = async () => {
  mapObject.value = searchMap.value?.leafletObject;

  if (mapObject.value) {
    mapReady.value = true;
    getBbox();

    // GeoLocate plugin
    leaflet.control.locate({ icon: 'mdi mdi-crosshairs-gps' }).addTo(mapObject.value)

    // const treeControl = L.control.layers.tree(baseTree).addTo(mapObject.value);

    console.debug('mapObject.value', mapObject.value)



    // GeoSearch plugin
    const provider = new OpenStreetMapProvider()
    GeoSearchControl({
      provider,
    }).addTo(mapObject.value)

    // Persistance des couches : écouter les changements du contrôle des couches
    mapObject.value.on('baselayerchange', (e: LayerEvent) => {
      const matched = baseLayers.value.find((l) => l.name === e.name)
      if (matched) {
        mapLayersStore.setSelectedBaseLayerId(matched.id)
      }
    })
    mapObject.value.on('overlayadd', (e: LayerEvent) => {
      mapLayersStore.setOverlayVisibility(e.name, true)
      if (e.name === 'Communes') {
        municipalitiesVisible.value = true
      }
    })
    mapObject.value.on('overlayremove', (e: LayerEvent) => {
      mapLayersStore.setOverlayVisibility(e.name, false)
      if (e.name === 'Communes') {
        municipalitiesVisible.value = false
      }
    })

    if (mapObject.value && editMode) {
      console.debug('editMode & mode', editMode, mode)
      mapObject.value.pm.addControls({
        position: 'topleft',
        drawMarker: mode === 'point',
        drawCircleMarker: mode === 'circle-marker',
        drawPolyline: mode === 'line',
        drawPolygon: mode === 'polygon',
        drawRectangle: mode === 'rectangle',
        drawCircle: mode === 'circle',
        drawText: false,
        editMode: false,
        dragMode: false,
        removalMode: false,
        cutPolygon: false,
        rotateMode: false,
      })
      mapObject.value.pm.setPathOptions({
        color: '#ba02f2',
        fillColor: '#ba02f2',
        fillOpacity: 0.4,
      })
      mapObject.value.on('pm:create', ({ layer }: { layer: NewLayerType }) => {
        if (createLayer) {
          mapObject.value?.removeLayer(createLayer);
        }
        layer.on('pm:dragdisable', ({ layer }: { layer: NewLayerType }) => {
          newGeoJSONObject.value = layer.toGeoJSON()
        })
        layer.on('pm:remove', ({ layer }: { layer: NewLayerType }) => {
          newGeoJSONObject.value = null
        })
        newGeoJSONObject.value = layer.toGeoJSON()
        createLayer.value = layer
        layer.on('pm:dragdisable', ({ layer }: { layer: NewLayerType }) => {
          newGeoJSONObject.value = layer.toGeoJSON()
        })
        // Object.assign(createLayer, layer)
        if (layer) {
          mapObject.value?.pm.disableDraw()
          mapObject.value?.pm.addControls({
            drawMarker: false,
            drawPolyline: false,
            dragMode: mode === 'point' ? true : false,
            editMode: mode === 'line' ? true : false,
            removalMode: true,
          })
        }
      })
      createLayer.value?.on('pm:drag', ({ layer }: { layer: NewLayerType }) => {
        newGeoJSONObject.value = layer.toGeoJSON()
        console.debug('layer pm:drag', newGeoJSONObject.value)
      })
      // mapObject.value.on('pm:drag', ({ layer }: { layer: NewLayerType }) => {
      //   newGeoJSONObject.value = layer.toGeoJSON()
      //   console.debug('pm:drag', newGeoJSONObject.value)
      // })
      mapObject.value.on("pm:globalremovalmodetoggled", ({ layer }: { layer: NewLayerType }) => {
        console.debug('pm:globalremovalmodetoggled', layer);
      });
      mapObject.value.on('pm:drawend', ({ layer }: { layer: NewLayerType }) => {
        console.debug('pm:drawend', layer)
      })
      // mapObject.value.on('pm:dragend', ({ layer }: { layer: NewLayerType }) => {
      //   console.debug('pm:dragend', layer)
      // })
      // mapObject.value.on('pm:dragstart', ({ layer }: { layer: NewLayerType }) => {
      //   console.debug('pm:dragstart', layer)
      // })
      mapObject.value.on('pm:update', ({ layer }: { layer: NewLayerType }) => {
        console.debug('pm:update', layer)
      })
      mapObject.value.on('pm:cancel', ({ layer }: { layer: NewLayerType }) => {
        console.debug('pm:cancel', layer)
      })
      mapObject.value.on('pm:change', ({ layer }: { layer: NewLayerType }) => {
        newGeoJSONObject.value = layer.toGeoJSON()
        console.debug('pm:change', newGeoJSONObject.value)
      })
      mapObject.value.on('pm:remove', ({ layer }: { layer: NewLayerType }) => {
        newGeoJSONObject.value = null
        createLayer.value = null;
        console.debug('map pm:remove', layer, newGeoJSONObject.value, createLayer.value)
        mapObject.value?.pm.globalDrawModeEnabled();
        // mapObject.value?.pm.removeControls({
        //   drawMarker: false,
        //   drawPolyline: false,
        //   dragMode: mode === 'point' ? true : false,
        //   editMode: mode === 'line' ? true : false,
        //   removalMode: true,
        // })

      })
      // mapObject.value.on('pm:remove', ({ layer }: { layer: NewLayerType }) => {
      //   if (createLayer === layer) {
      //     Object.assign(createLayer, null); // Clear the unique layer reference
      //   }
      // })
      mapObject.value.on('pm:edit', ({ layer }: { layer: NewLayerType }) => {
        // Trigger a change in the uniqueLayer reference

        console.debug('edit', layer)
        Object.assign(createLayer, mapObject.value?.geoJSON(layer.toGeoJSON()));
      })
      mapObject.value.on('pm:update', ({ layer }: { layer: NewLayerType }) => {
        // Trigger a change in the uniqueLayer reference
        Object.assign(createLayer, mapObject.value?.geoJSON(layer.toGeoJSON()));
      })
    }
  }
};

const lineColor = (feature: Feature) => {
  const lastDiag = feature.properties?.diagnosis[0]
  if (lastDiag) {
    const sgmt_moving_risk = lastDiag.sgmt_moving_risk?.code
    const sgmt_landscape_integr_risk = lastDiag.sgmt_landscape_integr_risk?.code
    const sgmt_topo_integr_risk = lastDiag.sgmt_topo_integr_risk?.code
    const note = (levelNotes[sgmt_moving_risk] ?? 0) + (levelNotes[sgmt_landscape_integr_risk] ?? 0) + (levelNotes[sgmt_topo_integr_risk] ?? 0)
    if (note < 4) {
      return 'blue'
    }
    if (note >= 4 && note < 7) {
      return 'orange'
    }
    else { return 'red' }
  }
  return 'grey'
}

const supportColor = (feature: Feature) => {
  const lastDiag = feature.properties?.diagnosis[0]
  if (lastDiag && lastDiag.pole_attractivity && lastDiag.pole_attractivity) {
    const attractivity = lastDiag.pole_attractivity.code
    const dangerousness = lastDiag.pole_dangerousness.code
    const note = levelNotes[attractivity] + levelNotes[dangerousness]
    if (note == 2) {
      return 'blue'
    }
    if (note > 2 && note < 5) {
      return 'orange'
    }
    else { return 'red' }
  }
  return 'grey'
}

const reverseBBoxString = (bounds: LatLngBounds) => {
  const coords: Array<number> = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()]
  return coords.toString()
}

</script>

<style>
#map {
  width: 100%;
}

.mapMarkerIcon {
  text-align: center;
  /* Horizontally center the text (icon) */
  line-height: 15px;
  /* Vertically center the text (icon) */
  color: white;
  font-size: 15px;
  background-color: red;
  border-radius: 50%;
}

.legend-toggle-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  background-color: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 1px solid #ddd;
}

.legend-toggle-btn.active {
  background-color: rgba(25, 118, 210, 0.9);
  color: white;
}

.legend-control-container {
  z-index: 1000;
  pointer-events: none;
  margin-right: 10px;
  margin-top: 50px;
}

.legend-control-container > * {
  pointer-events: auto;
}

.legend-panel {
  width: 380px;
  max-height: calc(100vh - 100px);
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
}

.legend-scrollable {
  max-height: calc(100vh - 150px);
  overflow-y: auto;
}

.legend-header {
  padding: 8px 12px !important;
  background: rgba(255, 255, 255, 0.95);
  position: sticky;
  top: 0;
  z-index: 1;
  min-height: auto;
}

.map-bottom-controls {
  position: absolute;
  bottom: 20px;
  right: 0px;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.actions-stack {
  display: flex;
  flex-direction: column;
  gap: 0;
  align-items: center;
}

.legend-toggle-fab {
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  width: 48px;
  height: 48px;
}

.legend-toggle-fab:hover {
  background: rgba(255, 255, 255, 1);
}

.legend-toggle-fab.active {
  background: rgba(25, 118, 210, 0.9) !important;
  color: white !important;
}

.attribution-control {
  pointer-events: auto;
  margin-left: 10px;
}

.attribution-text {
  font-size: 11px;
  color: #666;
  padding: 4px 6px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 4px;
  pointer-events: auto;
}

.attribution-text a {
  color: #0066cc;
  text-decoration: none;
}

.attribution-text a:hover {
  text-decoration: underline;
}
</style>
