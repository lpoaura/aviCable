<template>
    <v-sheet
        width="100%"
        max-width="600"
        class="mx-auto"
    >

    <v-form ref="signUpForm" v-model="formValid" @keyup.enter="signUp">

      <v-card class="mx-auto pa-10 pb-8" elevation="2" rounded="lg">

        <!-- Header -->
        <div class="text-center mb-8">
          <v-icon icon="mdi-account-plus-outline" size="48" color="primary" class="mb-3" />
          <h2 class="text-h5 font-weight-bold mb-1">{{ $t('auth.createAccount') }}</h2>
          <p class="text-body-2 text-medium-emphasis">{{ $t('auth.createAccountSubtitle') }}</p>
        </div>

        <!-- Username -->
        <v-text-field
          v-model="formValue.username"
          :label="$t('auth.username')"
          density="comfortable"
          prepend-inner-icon="mdi-account-outline"
          variant="outlined"
          :rules="required"
          autofocus
          class="mb-1"
          hide-details="auto"
        />
        <p class="text-caption text-medium-emphasis mb-4 ml-1">
          {{ $t('auth.usernameUsedForLogin') }}
        </p>

        <!-- First name / Last name -->
        <v-row dense>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="formValue.first_name"
              :label="$t('auth.firstName')"
              density="comfortable"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              :rules="required"
              hide-details="auto"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="formValue.last_name"
              :label="$t('auth.lastName')"
              density="comfortable"
              prepend-inner-icon="mdi-account-outline"
              variant="outlined"
              :rules="required"
              hide-details="auto"
            />
          </v-col>
        </v-row>

        <!-- Email -->
        <v-text-field
          v-model="formValue.email"
          :label="$t('auth.email')"
          density="comfortable"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          :rules="required"
          class="mb-4"
          hide-details="auto"
        />

        <!-- Password -->
        <v-text-field
          v-model="formValue.password"
          :label="$t('auth.password')"
          :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'"
          density="comfortable"
          prepend-inner-icon="mdi-lock-outline"
          variant="outlined"
          :rules="passwordRules"
          hide-details="auto"
          @click:append-inner="visible = !visible"
        />
        <v-progress-linear
          v-if="formValue.password"
          :model-value="pwdStrength.value"
          :color="pwdStrength.color"
          height="4"
          rounded
          class="mb-4"
        />

        <!-- Confirm password -->
        <v-text-field
          v-model="confirmPassword"
          :label="$t('auth.confirmPassword')"
          :append-inner-icon="visibleConfirm ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visibleConfirm ? 'text' : 'password'"
          density="comfortable"
          prepend-inner-icon="mdi-lock-check-outline"
          variant="outlined"
          :rules="confirmPasswordRules"
          hide-details="auto"
          @click:append-inner="visibleConfirm = !visibleConfirm"
        />

        <!-- Areas of intervention -->
        <v-autocomplete
          v-model="formValue.areas"
          :items="areas"
          item-title="label"
          item-value="id"
          :label="$t('auth.areasOfIntervention')"
          :rules="listRequired"
          chips
          deletable-chips
          multiple
          hide-selected
          clearable
          variant="outlined"
          density="comfortable"
          class="mt-4"
          hide-details="auto"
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
          @click="signUp()"
        >
          {{ $t('login.sign-up') }}
          <template #loader>
            <v-progress-circular indeterminate size="22" width="2" />
          </template>
        </v-btn>

        <!-- Back to login -->
        <div class="text-center text-body-2">
          <NuxtLink class="text-decoration-none text-primary font-weight-medium" to="/account/login">
            {{ $t('auth.alreadyHaveAccount') }}
          </NuxtLink>
        </div>

      </v-card>
    </v-form>
  </v-sheet>
</template>

<script setup lang="ts">
import zxcvbn from 'zxcvbn';
import {generateSnackbarMessage} from '~/helpers/messageHelpers'
import type { SignUpFormData } from '~/types/user'
const { t } = useI18n()
const router = useRouter()


const confirmPassword = ref(null)
const formValid = ref(false)
const loading = ref(false)
const formValue = reactive<SignUpFormData>({
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    organisms: '',
    areas: []
})
const required = reactive([v => !!v || t('valid.required')])
const listRequired = reactive([v => {
    return !!(v?.length) || t('valid.required')
}])
const passwordRules = reactive([
    (value: string) => !!value || t('auth.enterPassword'),
    (value: string) => (value && value.length >= 12) || t('auth.passwordMinLength'),
    (value: string) => zxcvbn(value).score >= 3 || t('auth.passwordStrengthRequired'),
])
const confirmPasswordRules = reactive([
    (value: string) => !!value || t('auth.confirmPassword'),
    (value: string) =>
        value === formValue.password || t('auth.confirmPasswordNotMatch'),
])

const visible = ref(false)
const visibleConfirm = ref(false)

const authStore = useAuthStore()
const nomenclaturesStore = useNomenclaturesStore()
const notificationStore = useNotificationStore()

const { areas } = storeToRefs(nomenclaturesStore)

const pwdStrength = computed(() => {
    if (formValue.password) {
        const result = zxcvbn(formValue.password);

        switch (result.score) {
            case 4:
                return {
                    color: "light-blue",
                    value: 100
                };
            case 3:
                return {
                    color: "light-green",
                    value: 75
                };
            case 2:
                return {
                    color: "yellow",
                    value: 50
                };
            case 1:
                return {
                    color: "orange",
                    value: 25
                };
            default:
                return {
                    color: "red",
                    value: 0
                };
        }
    }
    return {
        color: "red",
        value: 0
    }
})

const signUp = async () => {
    loading.value = true
    try {
        const data = await authStore.signUp(formValue)
        router.push('/')
        notificationStore.setInfo({
            type: 'success',
            msg: `User ${data?.username} successfully created, an email have been sent to administrators to valid your registration`
        })
    } catch (err: any) {
        console.error(err?.data ?? err)
        notificationStore.setInfo({
            type: 'error',
            msg: err?.data
                ? generateSnackbarMessage(err.data)
                : (err instanceof Error ? err.message : String(err))
        })
    } finally {
        loading.value = false
    }
}
</script>
