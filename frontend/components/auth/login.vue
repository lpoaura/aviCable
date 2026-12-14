<template>
    <v-sheet
        width="100%"
        max-width="600"
        class="mx-auto"
    >

    <v-form ref="loginForm" v-model="formValid" @keyup.enter="userLogin">

      <v-card class="mx-auto pa-10 pb-8" elevation="2" rounded="lg">

        <!-- Header -->
        <div class="text-center mb-8">
          <v-icon icon="mdi-shield-lock-outline" size="48" color="primary" class="mb-3" />
          <h2 class="text-h5 font-weight-bold mb-1">{{ $t('login.welcome-back') }}</h2>
          <p class="text-body-2 text-medium-emphasis">{{ $t('login.sign-in-to-continue') }}</p>
        </div>

        <!-- Username -->
        <v-text-field
          v-model="login.username"
          :label="$t('login.username')"
          density="comfortable"
          placeholder="ex: johndoe"
          prepend-inner-icon="mdi-account-outline"
          variant="outlined"
          :rules="nameRules"
          autofocus
          class="mb-4"
          hide-details="auto"
        />

        <!-- Password -->
        <v-text-field
          v-model="login.password"
          :label="$t('login.password')"
          :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'"
          density="comfortable"
          placeholder="••••••••"
          prepend-inner-icon="mdi-lock-outline"
          variant="outlined"
          :rules="pwdRules"
          hide-details="auto"
          @click:append-inner="visible = !visible"
        />

        <!-- Submit -->
        <v-btn
          block
          color="primary"
          size="large"
          variant="flat"
          class="mt-6 mb-6 text-none font-weight-bold"
          :loading="loading"
          :disabled="!formValid"
          @click="userLogin()"
        >
          {{ $t('login.sign-in') }}
          <template #loader>
            <v-progress-circular indeterminate size="22" width="2" />
          </template>
        </v-btn>

        <!-- Links -->
        <div class="d-flex justify-space-between align-center text-body-2">
          <NuxtLink class="text-decoration-none text-primary font-weight-medium" to="/account/signup">
            {{ $t('login.sign-up') }}
          </NuxtLink>
          <NuxtLink class="text-decoration-none text-medium-emphasis" to="/account/reset">
            {{ $t('login.forgotten-password') }}
          </NuxtLink>
        </div>

      </v-card>
    </v-form>
  </v-sheet>
</template>

<script setup lang="ts">
const { t } = useI18n()

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const mapLayersStore = useMapLayersStore()
const nomenclaturesStore = useNomenclaturesStore()
const globalStore = useGlobalStore()

const {isAuthenticated} = storeToRefs(authStore)
const formValid = ref(false)
const loading = ref(false)
const login = reactive({
  username: '',
  password: ''
})
const nameRules = reactive([v => !!v || t('login.required_username_msg')])
const pwdRules = reactive([v => !!v || t('login.required_pwd_msg')])
const visible = ref(false)

const redirectTo = getSafeRedirect(route.query.redirect, '/search')

router.push(redirectTo)

const getBaseMapLayers = async () => {
  await mapLayersStore.getMapBaseLayers()
}

const getNomenclatures = async () => {
  await nomenclaturesStore.getNomenclatures()
}

const refreshInitialData = async () => {
  if (isAuthenticated) {
    await getBaseMapLayers()
    await getNomenclatures()
    globalStore.setUserAvatar()
  }
}


// const nomenclaturesStore = useNomenclaturesStore()

const userLogin = async () => {
  try {
    if (formValid.value) {
      console.log('authStore', authStore)
      await authStore.login(login)
      notificationStore.setInfo({
        type: 'success',
        msg: `You successfully logged in`
      })
      await refreshInitialData()
      router.push(redirectTo)
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error('Login error', error.message)
    }
    const message = error.message || error
    notificationStore.setInfo({
      type: 'error',
      msg: message
    })
    console.error(error)
  }
}
</script>
