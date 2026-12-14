<template>
  <v-app-bar :density="mobile ? 'compact' : 'default'" elevation="1">
    <v-app-bar-nav-icon variant="text" @click.stop="drawer = !drawer" />

    <v-toolbar-title class="d-flex align-center ga-2">
      <v-avatar image="/img/icon.png" rounded="0" size="28" />
      <span v-if="!mobile || !isSmallMobile">{{ $t('app.appShortName') }}</span>
    </v-toolbar-title>

    <v-spacer />

    <!-- User menu -->
    <v-menu v-if="authStore.isAuthenticated" location="bottom end" transition="scale-transition">
      <template #activator="{ props }">
        <v-btn variant="text" class="mr-2 px-2" v-bind="props">
          <v-avatar
            :image="`https://randomuser.me/api/portraits/lego/${userAvatar}.jpg`"
            size="32"
            class="mr-2"
          />
          <span v-if="!mobile" class="text-body-2 font-weight-medium">
            {{ authStore.userInfo?.username || '' }}
          </span>
          <v-icon size="18">mdi-chevron-down</v-icon>
        </v-btn>
      </template>
      <v-list density="compact" min-width="200">
        <v-list-item
          :title="authStore.userInfo?.username || ''"
          :subtitle="authStore.userInfo?.email || ''"
          class="font-weight-medium"
        />
        <v-divider class="my-1" />
        <v-list-item prepend-icon="mdi-logout" :title="$t('app.logout')" @click="authStore.logout()" />
      </v-list>
    </v-menu>

    <!-- Login button when not authenticated -->
    <v-btn
      v-else
      color="primary"
      variant="flat"
      class="mr-2 text-none"
      prepend-icon="mdi-login"
      @click="router.push('/account/login')"
    >
      {{ $t('app.signin') }}
    </v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify'
const { mobile } = useDisplay()
const isSmallMobile = useDisplay().smAndDown

const router = useRouter()
const authStore = useAuthStore()
const globalStore = useGlobalStore()
const { drawer, userAvatar } = storeToRefs(globalStore)
</script>
