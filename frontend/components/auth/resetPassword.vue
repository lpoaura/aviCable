<template>
  <v-sheet width="100%" max-width="600" class="mx-auto">
    <v-form ref="loginForm" v-model="valid" @keyup.enter="userResetPassword">

      <v-card class="mx-auto pa-12 pb-8" elevation="0" rounded="lg">

        <div class="text-body-large text-medium-emphasis">Reset password</div>

        <v-text-field density="compact" placeholder="Email" prepend-inner-icon="mdi-account-outline" variant="outlined"
          v-model="reset.email" :rules="emailRules" @keyup.enter="userResetPassword" autofocus></v-text-field>

        <v-btn block class="mb-8" color="blue" size="large" variant="flat" :loading="loading" :disabled="!valid"
          @click.stop="userResetPassword()">
          {{ $t('auth.resetPassword') }}
        </v-btn>

        <v-snackbar :timeout="2000" color="success" v-model="successMessage">
          {{ $t('auth.resetPasswordRequestSent') }}
        </v-snackbar>
      </v-card>
    </v-form>

  </v-sheet>
</template>

<script setup lang="ts">
import type { NotificationInfo } from '~/types/notifications'

const { t } = useI18n()
const router = useRouter()


const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const successMessage = ref(false)
const valid = ref(false)
const loading = ref(false)

const reset = reactive({
  email: ''
})

const emailRules = reactive([(v: string) => /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(v) || t('auth.invalidEmail')])

const userResetPassword = async () => {
  if (!valid.value) return
  loading.value = true
  try {
    await authStore.resetPassword(reset.email)
    notificationStore.setInfo({
      type: 'success',
      msg: t('auth.resetPasswordRequestSent')
    })
    router.push("/")
  } catch (err) {
    console.error(err)
    const error: NotificationInfo = {
      type: 'error',
      msg: err instanceof Error ? err.message : String(err)
    }
    notificationStore.setInfo(error)
  } finally {
    loading.value = false
  }
}
</script>
