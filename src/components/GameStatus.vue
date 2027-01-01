<script setup lang="ts">
import { computed } from "vue";
import { type Game, games, getErrorText, getStatusText, stateIcons } from "../scripts/games.ts";

// Describes the given game or, without one, how the day is going
const props = defineProps<{ game?: Game }>();

interface Status {
  icon: string;
  text: string;
  title?: string;
  hint?: string;
  isError?: boolean;
}

function describeGame(game: Game): Status {
  return {
    icon: game.enabled ? stateIcons[game.state] : "icon-[lucide--power-off]",
    title: game.name,
    text: getStatusText(game),
    // Error messages need the whole line
    hint:
      game.enabled && game.state === "error" ? "" : `Click to turn ${game.enabled ? "off" : "on"}`,
  };
}

function describeDay(): Status {
  const enabled = games.filter((game) => game.enabled);
  const failed = enabled.filter(({ state }) => state === "error");
  const claimed = enabled.filter(({ state }) => state === "claimed");

  if (enabled.length === 0) {
    return {
      icon: "icon-[lucide--mouse-pointer-click] text-primary",
      text: "Click the games you play",
    };
  }
  if (enabled.some(({ state }) => state === "claiming")) {
    return { icon: stateIcons.claiming, text: "Claiming..." };
  }
  if (failed.length > 0) {
    const text = getErrorText(failed[0]);
    const isSameError = failed.every((game) => getErrorText(game) === text);
    return {
      icon: stateIcons.error,
      title: failed.length > 1 && isSameError ? `${failed.length} games` : failed[0].name,
      text,
      hint: isSameError ? "" : `+${failed.length - 1}`,
      isError: true,
    };
  }
  if (claimed.length === enabled.length) {
    return { icon: stateIcons.claimed, text: "All claimed today" };
  }
  return {
    icon: stateIcons.pending,
    text: `${claimed.length} of ${enabled.length} claimed today`,
  };
}

const status = computed(() => (props.game ? describeGame(props.game) : describeDay()));
</script>

<template>
  <div
    class="flex h-4 items-center gap-1.5 text-xs"
    :class="status.isError ? 'text-error' : 'text-base-content/65'"
  >
    <span class="size-3.5 shrink-0" :class="status.icon" />
    <span class="truncate" :title="status.text">
      <template v-if="status.title">
        <strong class="font-semibold" :class="{ 'text-base-content': !status.isError }">{{
          status.title
        }}</strong>
        ·
      </template>
      {{ status.text }}
    </span>
    <span v-if="status.hint" class="ml-auto shrink-0 opacity-70">{{ status.hint }}</span>
  </div>
</template>

<style scoped></style>
