<template>
    <auth-activate />
</template>

<script lang="ts" setup>
definePageMeta({
  middleware: 'auth',
})
</script>
