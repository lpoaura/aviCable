<template>
  <div class="map-legend" v-if="visibleGroups && visibleGroups.length > 0">
    <div class="legend-header">
      <span>Légende</span>
      <v-btn
        icon="mdi-close"
        density="compact"
        variant="text"
        size="small"
        @click="emit('close')"
      />
    </div>

    <div class="legend-content">
      <div
        v-for="(group, groupIndex) in visibleGroups"
        :key="'group-' + groupIndex"
        class="legend-group"
      >
        <div class="legend-group-header">
          <span>{{ group.name }}</span>
        </div>

        <div class="legend-group-items">
          <div
            v-for="(item, index) in group.items"
            :key="'item-' + groupIndex + '-' + index"
            class="legend-item"
          >
            <div class="legend-symbol">
              <!-- Symbole pour les points -->
              <div
                v-if="item.type === 'point'"
                class="point-symbol"
                :style="{
                  'background-color': item.strokeColor || item.fillColor || 'transparent',
                  'border-color': item.color || item.strokeColor || 'transparent'
                }"
              ></div>

              <!-- Symbole pour les lignes -->
              <div
                v-if="item.type === 'line'"
                class="line-symbol"
              >
                <div
                  class="line-symbol-inner"
                  :style="{
                    'background-color': item.color || 'transparent',
                    'height': getLineHeight(item),
                    'border-top': getLineStyle(item)
                  }"
                ></div>
              </div>

              <!-- Symbole pour les polygones -->
              <div
                v-if="item.type === 'polygon'"
                class="polygon-symbol"
                :style="{
                  'background-color': item.fillColor || 'transparent',
                  'border': getPolygonBorderStyle(item)
                }"
              ></div>
            </div>

            <div class="legend-label">
              <span>{{ item.name }}</span>
              <div v-if="item.description" class="legend-description">
                {{ item.description }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue'

interface LegendItem {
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

interface LegendGroup {
  name: string
  type: 'layer'
  isVisible: boolean
  items: LegendItem[]
}

const props = defineProps({
  legendGroups: {
    type: Array as PropType<LegendGroup[]>,
    default: () => []
  },
  visibleOverlays: {
    type: Object as PropType<Record<string, boolean>>,
    default: () => ({})
  }
})

const emit = defineEmits(['close'])

const visibleGroups = computed(() => {
  return props.legendGroups.filter(group => {
    // Vérifier si le groupe ou au moins un de ses éléments est visible
    return group.isVisible
  })
})

const getLineStyle = (item: LegendItem) => {
  const color = item.color || '#000'
  const weight = item.weight || 2
  const dashArray = item.dashArray || 'none'
  const opacity = item.opacity ?? 1

  return `${weight}px ${dashArray} ${color}`
}

const getLineHeight = (item: LegendItem) => {
  const weight = item.weight || 2
  return `${weight}px`
}

const getPolygonBorderStyle = (item: LegendItem) => {
  const color = item.color || item.strokeColor || '#000'
  const weight = item.weight || 1
  const opacity = item.opacity ?? 1

  return `${weight}px solid ${color}`
}
</script>

<style scoped>
.map-legend {
  position: absolute;
  bottom: 20px;
  right: 50px; /* Pour éviter de chevaucher l'échelle */
  z-index: 1000;
  background-color: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 12px;
  max-width: 350px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid #ddd;
}

.legend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #eee;
  font-weight: 600;
  font-size: 14px;
}

.legend-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.legend-group {
  margin-bottom: 12px;
}

.legend-group-header {
  font-weight: 600;
  font-size: 13px;
  color: #333;
  margin-bottom: 6px;
  padding-bottom: 4px;
  border-bottom: 1px solid #f0f0f0;
}

.legend-group-items {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 8px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legend-symbol {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 20px;
}

.point-symbol {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border-width: 1px;
  border-style: solid;
}

.line-symbol {
  width: 24px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.line-symbol-inner {
  width: 100%;
  border-radius: 1px;
}

.polygon-symbol {
  width: 16px;
  height: 16px;
  border-radius: 2px;
}

.legend-label {
  flex: 1;
  font-size: 13px;
}

.legend-description {
  font-size: 11px;
  color: #666;
  margin-top: 2px;
  font-style: italic;
}
</style>
