<template>
  <v-navigation-drawer v-model="drawer" :rail="rail" :temporary="mobile">
    <!-- Top bar: mobile close + desktop rail toggle -->
    <div class="d-flex justify-end pa-2">
      <v-btn
        v-if="mobile"
        icon="mdi-chevron-left"
        variant="text"
        @click.stop="drawer = false"
      />
      <v-btn
        v-if="!mobile"
        :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
        variant="text"
        @click.stop="rail = !rail"
      />
    </div>

    <!-- Navigation -->
    <v-list density="compact" nav>
      <v-list-item
        prepend-icon="mdi-home-outline"
        :title="t('nav.home_page')"
        to="/"
        exact
      />
      <v-list-item
        v-for="[icon, text, url] in links"
        v-if="authStore.isAuthenticated"
        :key="url"
        :prepend-icon="icon"
        :title="text"
        :to="url"
        exact
      />
      <v-list-item
        prepend-icon="mdi-information-outline"
        :title="t('nav.about')"
        to="/about"
        exact
      />
    </v-list>

    <!-- Bottom section (authenticated only) -->
    <template v-if="authStore.isAuthenticated" #append>
      <v-divider />
      <v-list density="compact" nav>
        <v-list-item
          prepend-icon="mdi-cogs"
          :title="t('nav.admin')"
          href="/api/admin/"
        />
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { useDisplay } from 'vuetify'

const { t } = useI18n()
const { mobile } = useDisplay()

const authStore = useAuthStore()
const globalStore = useGlobalStore()
const { drawer } = storeToRefs(globalStore)

const links = ref([
  ['mdi-map-search', t('nav.application'), '/search']
])

const rail = ref(!mobile.value)

watch(mobile, (val) => {
  rail.value = !val
})
</script>
