<script setup lang="ts">
import { ref } from "vue";
import { type Game, games, loadGames } from "../scripts/games.ts";
import GameOption from "./GameOption.vue";
import GameStatus from "./GameStatus.vue";

// Browsers limit popups to 600px of height, these fit up to 10 games without scrolling
const layouts = [
  { maxGames: 5, columns: 5, icon: "size-14 rounded-[14px]", name: "text-[11.5px] leading-3.5" },
  { maxGames: 6, columns: 3, icon: "size-13.5 rounded-[14px]", name: "text-xs leading-[15px]" },
  {
    maxGames: 8,
    columns: 4,
    icon: "size-12 rounded-[13px]",
    name: "max-w-19 text-[11.5px] leading-[13.5px]",
  },
  {
    maxGames: Infinity,
    columns: 5,
    icon: "size-12 rounded-[13px]",
    name: "text-[11px] leading-[13px]",
  },
];
const layout = layouts.find(({ maxGames }) => games.length <= maxGames)!;

await loadGames();

// Enabled games go first. Only sorted when opening the popup, so that nothing moves on click
const sortedGames = [...games].sort((a, b) => Number(b.enabled) - Number(a.enabled));
const hoveredGame = ref<Game>();
</script>

<template>
  <div class="px-4 pt-[11px] pb-2.5">
    <GameStatus :game="hoveredGame" class="mb-2.5" />
    <div
      class="-mx-1 grid items-start gap-y-[9px]"
      :style="{ gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))` }"
    >
      <GameOption
        v-for="game in sortedGames"
        :key="game.name"
        :game="game"
        :iconClass="layout.icon"
        :nameClass="layout.name"
        @mouseenter="hoveredGame = game"
        @mouseleave="hoveredGame = undefined"
        @focus="hoveredGame = game"
        @blur="hoveredGame = undefined"
      />
    </div>
  </div>
</template>

<style scoped></style>
