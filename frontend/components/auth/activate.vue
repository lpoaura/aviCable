<template>
    <v-sheet
        width="100%"
        max-width="600"
        class="mx-auto d-flex flex-column justify-center"
        min-height="100vh"
    >
        <v-card class="mx-auto pa-10 pb-8" elevation="1" width="100%">
            <!-- En-tête avec icône -->
            <div class="text-center mb-8">
                <v-avatar :color="checkStatus || 'primary'" size="80" class="mb-4">
                    <v-icon size="40" color="white">{{ icon }}</v-icon>
                </v-avatar>
                <h1 class="text-h4 font-weight-bold">{{ $t('auth.accountActivation') }}</h1>
            </div>

            <!-- Informations utilisateur -->
            <v-card v-if="user" variant="outlined" class="mb-6 pa-4 rounded-lg bg-grey-lighten-5">
                <div class="d-flex align-center mb-3">
                    <v-icon color="primary" class="mr-2">mdi-account</v-icon>
                    <span class="text-subtitle-1 font-weight-medium">{{ user?.full_name }}</span>
                </div>

                <v-divider class="my-3"></v-divider>

                <div class="d-flex align-center mb-2">
                    <v-icon size="20" color="grey-darken-1" class="mr-2">mdi-at</v-icon>
                    <code class="text-body-2">{{ user?.username }}</code>
                </div>

                <div class="d-flex align-center mb-2">
                    <v-icon size="20" color="grey-darken-1" class="mr-2">mdi-email-outline</v-icon>
                    <span class="text-body-2">{{ user?.email }}</span>
                </div>

                <div class="d-flex align-start mt-3">
                    <v-icon size="20" color="grey-darken-1" class="mr-2 mt-1">mdi-map-marker-radius</v-icon>
                    <div class="flex-grow-1">
                        <span class="text-body-2 font-weight-medium">Zonages :</span>
                        <div v-if="user?.areas?.length" class="d-flex flex-wrap ga-2 mt-2">
                            <v-chip
                                v-for="area in user.areas"
                                :key="area.id"
                                size="small"
                                color="primary"
                                variant="tonal"
                                class="text-none"
                            >
                                {{ area.label }}
                            </v-chip>
                        </div>
                        <span v-else class="text-body-2 text-grey-darken-1 mt-1 d-block">Aucune zone définie</span>
                    </div>
                </div>
            </v-card>

            <!-- Bouton d'action -->
            <v-btn
                :disabled="disabled"
                :loading="disabled"
                block
                size="large"
                @click="activateUser()"
                color="success"
                class="text-none font-weight-bold rounded-lg"
                elevation="1"
            >
                <v-icon start>mdi-check-circle-outline</v-icon>
                {{ $t('auth.activate') }}
            </v-btn>
        </v-card>
    </v-sheet>
</template>

<script lang="ts" setup>
import type { UserFull } from '~/types/user'
import type { NotificationInfo } from '~/types/notifications'

const notificationStore = useNotificationStore()

const route = useRoute()
const router = useRouter()
const token = computed(() => route.query.token)
const user = ref<UserFull | null>(null)
const disabled = ref(false)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const icon = computed(() => {
    switch (checkStatus.value) {
        case 'error':
            return 'mdi-alert-circle';
        case 'info':
            return 'mdi-information-outline';
        case 'success':
            return 'mdi-check-circle';
        default:
            return 'mdi-help-circle-outline';
    }

})

const checkStatus = ref<string>()

const getInfo = async () => {
    try {
        const data = await api.get<UserSimple>(`/api/v1/user/activate/${token.value}/`)
        user.value = data
    } catch (error) {
        if (error && error instanceof Error) {
            notificationStore.setInfo({
                type: 'error',
                msg: error.message
            })
        }
        else {
            notificationStore.setInfo({
                type: 'error',
                msg: `${error}`
            })
        }
    }
}

const activateUser = async () => {
    try {
        const data = await api.patch<NotificationInfo>(`/api/v1/user/activate/${token.value}/`)
        notificationStore.setInfo(data)
        checkStatus.value = data?.type
    } catch (error) {
        if (error && error instanceof Error) {
            notificationStore.setInfo({
                type: 'error',
                msg: error.message
            })
        }
        else {
            notificationStore.setInfo({
                type: 'error',
                msg: `${error}`
            })
        }
        checkStatus.value = 'error'
    }
    await sleep(2000)
    router.push("/")
}

onMounted(() => getInfo())

</script>
