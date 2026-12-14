<template>
  <v-sheet width="100%" max-width="600" class="mx-auto">
    <v-form ref="confirmForm" v-model="formValid" @keyup.enter="submitNewPassword">

      <v-card class="mx-auto pa-12 pb-8" elevation="0" rounded="lg">

        <div class="text-body-large text-medium-emphasis">{{ $t('auth.setNewPassword') }}</div>

        <v-text-field v-model="form.newPassword" :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'" density="compact" :placeholder="$t('auth.password')"
          prepend-inner-icon="mdi-lock-outline" variant="outlined" :rules="passwordRules"
          @click:append-inner="visible = !visible" autofocus />
        <v-progress-linear v-if="pwdStrength" v-model="pwdStrength.value" :color="pwdStrength.color" />

        <v-text-field v-model="form.reNewPassword" :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'" density="compact" :placeholder="$t('auth.confirmPassword')"
          prepend-inner-icon="mdi-lock-outline" variant="outlined" :rules="confirmPasswordRules"
          @click:append-inner="visible = !visible" />

        <v-btn block class="mb-8 mt-4" color="blue" size="large" variant="flat" :loading="loading"
          :disabled="!formValid" @click.stop="submitNewPassword()">
          {{ $t('auth.confirmNewPassword') }}
        </v-btn>
      </v-card>
    </v-form>
  </v-sheet>
</template>

<script setup lang="ts">
import zxcvbn from 'zxcvbn'
import { generateSnackbarMessage } from '~/helpers/messageHelpers'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()

const authStore = useAuthStore()
const notificationStore = useNotificationStore()

const uid = computed(() => route.params.uid as string)
const token = computed(() => route.params.token as string)

const formValid = ref(false)
const loading = ref(false)
const visible = ref(false)

const form = reactive({
  newPassword: '',
  reNewPassword: '',
})

const passwordRules = reactive([
  (value: string) => !!value || t('auth.enterPassword'),
  (value: string) => (value && value.length >= 12) || t('auth.passwordMinLength'),
  (value: string) => zxcvbn(value).score >= 3 || t('auth.passwordStrengthRequired'),
])
const confirmPasswordRules = reactive([
  (value: string) => !!value || t('auth.enterPassword'),
  (value: string) => value === form.newPassword || t('auth.confirmPasswordNotMatch'),
])

const pwdStrength = computed(() => {
  if (form.newPassword) {
    const result = zxcvbn(form.newPassword)
    switch (result.score) {
      case 4:
        return { color: 'light-blue', value: 100 }
      case 3:
        return { color: 'light-green', value: 75 }
      case 2:
        return { color: 'yellow', value: 50 }
      case 1:
        return { color: 'orange', value: 25 }
      default:
        return { color: 'red', value: 0 }
    }
  }
  return { color: 'red', value: 0 }
})

const submitNewPassword = async () => {
  if (!formValid.value) return
  loading.value = true
  try {
    await authStore.resetPasswordConfirm(uid.value, token.value, form.newPassword, form.reNewPassword)
    notificationStore.setInfo({
      type: 'success',
      msg: t('auth.passwordResetSuccess'),
    })
    router.push('/account/login')
  } catch (err: any) {
    console.error(err?.data ?? err)
    notificationStore.setInfo({
      type: 'error',
      msg: err?.data
        ? generateSnackbarMessage(err.data)
        : (err instanceof Error ? err.message : String(err)),
    })
  } finally {
    loading.value = false
  }
}
</script>
