<template>
  <v-container class="pa-0 d-flex" :style="{ height: containerHeight, overflow: 'hidden' }" fluid>
    <v-row class="fill-height" gap="0" no-gutters>
      <v-col :cols="mobile ? 12 : 6" class="pr-0 pt-0 pb-0 overflow-hidden"
        :class="mobile ? (isSearchPage ? 'fill-height' : 'h-50') : 'fill-height'">
        <slot name="map">
          <map-search :edit-mode="false" />
        </slot>
      </v-col>
      <v-col v-if="!(mobile && isSearchPage)" :cols="mobile ? 12 : 6" class="pa-0 overflow-y-auto"
        :class="mobile ? (isSearchPage ? 'fill-height' : 'h-50') : 'fill-height'">
        <slot />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const route = useRoute()

const isSearchPage: Computed<boolean> = computed(() => route.path == '/search')

// v-app-bar height: 64px (default density) / 56px (compact density on mobile)
const containerHeight = computed(() => mobile.value ? 'calc(100vh - 56px)' : 'calc(100vh - 64px)')
</script>
