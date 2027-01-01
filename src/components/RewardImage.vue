<script setup lang="ts">
import { computed, ref, watch } from "vue";
import rewardFits from "../assets/reward-fits.json";
import type { Reward } from "../scripts/store";

const props = defineProps<{
  reward: Reward;
}>();

const isBroken = ref(false);

// Every image comes with a different margin. This centers them and makes them look about the same
// size, and none of them goes outside its diamond
const fit = computed(() => {
  const fits: Record<string, { scale: number; x: number; y: number }> = rewardFits;
  const { scale, x, y } = fits[props.reward.name] ?? { scale: 1, x: 0, y: 0 };
  return { scale, translate: `${x}% ${y}%` };
});

watch(
  () => props.reward.icon,
  () => (isBroken.value = false),
);
</script>

<template>
  <span class="grid place-items-center">
    <img
      v-if="props.reward.icon && !isBroken"
      class="size-full object-contain"
      :src="props.reward.icon"
      :style="fit"
      alt=""
      @error="isBroken = true"
    />
    <span v-else class="icon-[lucide--gift] size-3/5" />
  </span>
</template>
