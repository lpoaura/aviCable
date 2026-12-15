<template>
  <v-container class="pa-0 d-flex fill-height" fluid>
    <v-row class="fill-height" gap="0" no-gutters>
      <!-- Map column -->
      <v-col :cols="mapCols" class="pr-0 pt-0 pb-0 overflow-hidden fill-height position-relative">
        <slot name="map">
          <map-search :edit-mode="false" />
        </slot>

        <!-- Mobile: FAB to open content bottom sheet -->
        <v-btn
          v-if="mobile && !isSearchPage"
          class="fab-map"
          color="primary"
          icon="mdi-format-list-bulleted"
          size="large"
          elevation="4"
          @click="globalStore.bottomSheetOpen = true"
        />
      </v-col>

      <!-- Content column: desktop & tablet side-by-side -->
      <v-col v-if="!mobile" :cols="contentCols" class="pa-0 overflow-y-auto fill-height">
        <slot />
      </v-col>
    </v-row>

    <!-- Mobile: content in bottom sheet -->
    <v-bottom-sheet
      v-if="mobile"
      v-model="globalStore.bottomSheetOpen"
      inset
    >
      <v-card class="d-flex flex-column" height="70vh">
        <v-card-title class="d-flex align-center justify-space-between py-2 shrink-0">
          <span class="text-body-1 font-weight-medium">{{ $t('layout.panel') }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="globalStore.bottomSheetOpen = false" />
        </v-card-title>
        <v-divider class="shrink-0" />
        <v-card-text class="flex-grow-1 overflow-y-auto pa-0" style="min-height: 0">
          <slot />
        </v-card-text>
      </v-card>
    </v-bottom-sheet>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const { mobile, md, lg } = useDisplay()
const route = useRoute()
const { t } = useI18n()
const globalStore = useGlobalStore()

const isSearchPage: Computed<boolean> = computed(() => route.path == '/search')

// Vuetify 4: no `tablet` in useDisplay — tablet = md and not lg
const isTablet = computed(() => md.value && !lg.value)

// Desktop (lg+): 6/6 — Tablet (md): 5/7 — Mobile: map full width, content in bottom sheet
const mapCols = computed(() => {
  if (mobile.value) return 12
  if (isTablet.value) return 5
  return 6
})
const contentCols = computed(() => {
  if (isTablet.value) return 7
  return 6
})
</script>

<style scoped>
.fab-map {
  position: absolute;
  bottom: 16px;
  right: 16px;
  z-index: 1000;
}
</style>
