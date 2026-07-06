<template><a-tag :color="statusColor(status)" class="status-tag"><span class="tag-dot"></span>{{ statusLabel(status) }}</a-tag></template>
<script setup>import { statusColor,statusLabel } from '../utils/helpers'; defineProps({status:String})</script>
