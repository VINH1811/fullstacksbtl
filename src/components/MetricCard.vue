<template>
  <article class="metric-card" :style="{ '--accent': accent }">
    <div class="metric-head"><span class="metric-icon"><component :is="icon" /></span><span v-if="trend" class="metric-trend">{{ trend }}</span></div>
    <strong>{{ formatted }}</strong><span>{{ label }}</span><small v-if="hint">{{ hint }}</small>
  </article>
</template>
<script setup>
import { computed } from 'vue'; import { money, number } from '../utils/helpers'
const props=defineProps({label:String,value:[String,Number],hint:String,trend:String,icon:Object,accent:{type:String,default:'#246bfe'},currency:Boolean})
const formatted=computed(()=>props.currency?money(props.value):typeof props.value==='number'?number(props.value):props.value??'—')
</script>
