<script setup lang="ts">
defineOptions({ name: "CountdownTimer" });

import { computed, onMounted, onUnmounted, ref } from "vue";
import { getSecondsUntilNextMidnightUTC8 } from "../scripts/utils.ts";

const secondsLeft = ref(getSecondsLeft());
let interval: number;

const countdown = computed(() => {
  const h = Math.floor(secondsLeft.value / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((secondsLeft.value % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = (secondsLeft.value % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
});

function getSecondsLeft(): number {
  return (getSecondsUntilNextMidnightUTC8() - 1) % 86400;
}

onMounted(() => {
  interval = window.setInterval(() => (secondsLeft.value = getSecondsLeft()), 1000);
});
onUnmounted(() => clearInterval(interval));
</script>

<template>
  <span>{{ countdown }}</span>
</template>
