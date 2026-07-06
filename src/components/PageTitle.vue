<template>
  <header v-if="$slots.actions" class="page-command-bar" :aria-label="title">
    <div class="page-command-spacer"></div>
    <div class="page-actions"><slot name="actions" /></div>
  </header>
</template>
<script setup>
defineProps({ eyebrow: String, title: { type: String, required: true }, description: String })
</script>
