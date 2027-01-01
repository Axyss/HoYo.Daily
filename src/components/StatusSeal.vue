<script setup lang="ts">
const props = defineProps<{
  status: "success" | "error";
}>();
</script>

<template>
  <span class="seal" :class="props.status">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path :d="props.status === 'success' ? 'M19 7.5 10 17l-5-5' : 'M18 6 6 18M6 6l12 12'" />
    </svg>
  </span>
</template>

<style scoped>
.seal {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 1em;
  height: 1em;
  color: var(--seal-content);
}

.seal::before {
  position: absolute;
  inset: 14.6%;
  rotate: 45deg;
  border-radius: 22%;
  background: var(--success);
  content: "";
}

.seal.error::before {
  background: var(--error);
}

svg {
  position: relative;
  width: 0.5em;
  fill: none;
  stroke: currentColor;
  stroke-width: 3.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
