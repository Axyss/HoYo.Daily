<script setup lang="ts">
import { type Game, getStatusText, stateIcons, toggleGame } from "../scripts/games.ts";

const props = defineProps<{
  game: Game;
  iconClass: string;
  nameClass: string;
}>();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="props.game.enabled"
    class="group focus-visible:outline-primary flex min-w-0 cursor-pointer flex-col items-center gap-[5px] rounded-lg focus-visible:outline-2"
    @click="toggleGame(props.game)"
  >
    <span
      class="relative shrink-0 duration-200 group-hover:scale-104 motion-reduce:transform-none"
      :class="props.iconClass"
    >
      <span
        class="absolute inset-0 overflow-hidden rounded-[inherit] duration-200"
        :class="
          props.game.enabled
            ? 'shadow-[0_2px_7px_rgb(112_51_255/0.28)]'
            : 'opacity-45 grayscale-100 group-hover:opacity-65'
        "
      >
        <!-- Taller than its box, so that the black band at the bottom of the icons is left out -->
        <img
          class="absolute inset-x-0 top-0 h-[117.5%] w-full max-w-none object-cover"
          :src="props.game.icon"
          alt=""
        />
      </span>
      <span
        class="absolute inset-0 rounded-[inherit] ring-1 ring-black/10 ring-inset dark:ring-white/10"
      />
      <span
        v-if="props.game.enabled && props.game.state !== 'pending'"
        class="bg-base-100 absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full"
      >
        <span class="size-4" :class="stateIcons[props.game.state]" />
      </span>
    </span>
    <span
      class="-mx-1 text-center font-medium text-balance"
      :class="[props.nameClass, { 'text-base-content/50': !props.game.enabled }]"
    >
      {{ props.game.name }}
    </span>
    <span class="sr-only">{{ getStatusText(props.game) }}</span>
  </button>
</template>

<style scoped></style>
