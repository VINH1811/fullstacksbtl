<template>
  <a-config-provider :theme="themeConfig">
    <router-view v-slot="{ Component, route }">
      <transition name="page" mode="out-in">
        <component :is="Component" :key="route.fullPath" />
      </transition>
    </router-view>
  </a-config-provider>
</template>

<script setup>
const themeConfig = {
  token: {
    colorPrimary: '#246bfe',
    colorInfo: '#246bfe',
    colorSuccess: '#16a66a',
    colorWarning: '#e58b18',
    colorError: '#e54f5f',
    colorText: '#182230',
    colorTextSecondary: '#667085',
    colorBorder: '#e4e9f2',
    borderRadius: 12,
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  components: {
    Button: { controlHeight: 40, borderRadius: 11, fontWeight: 700 },
    Input: { controlHeight: 42, borderRadius: 11 },
    Select: { controlHeight: 42, borderRadius: 11 },
    DatePicker: { controlHeight: 42, borderRadius: 11 },
    Table: { headerBg: '#f8fafc', headerColor: '#667085', rowHoverBg: '#f7faff' },
    Modal: { borderRadiusLG: 20 },
  },
}
</script>
