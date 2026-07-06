<template>
  <div class="brand" :class="{ compact }">
    <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
    <span v-if="!compact" class="brand-copy"><strong>WLPRO</strong><small>Human Resource Management</small></span>
  </div>
</template>
<script setup>defineProps({ compact: Boolean })</script>
<style scoped>
.brand{display:flex;align-items:center;gap:12px;min-width:0}.brand-mark{position:relative;display:grid;width:42px;height:42px;flex:0 0 42px;place-items:center;border-radius:13px;background:linear-gradient(145deg,#246bfe,#6046ec);box-shadow:0 10px 24px rgba(36,107,254,.28);overflow:hidden}.brand-mark:before{content:'';position:absolute;width:26px;height:26px;border:3px solid rgba(255,255,255,.96);border-radius:9px;transform:rotate(45deg)}.brand-mark i{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff}.brand-mark i:nth-child(1){top:10px}.brand-mark i:nth-child(2){bottom:10px;left:10px}.brand-mark i:nth-child(3){right:10px;bottom:10px}.brand-copy{display:grid;line-height:1.05;white-space:nowrap}.brand-copy strong{font-size:19px;letter-spacing:.06em;color:var(--ink)}.brand-copy small{margin-top:5px;color:var(--muted);font-size:9px;font-weight:700;letter-spacing:.09em;text-transform:uppercase}.compact .brand-mark{width:40px;height:40px;flex-basis:40px}
</style>
