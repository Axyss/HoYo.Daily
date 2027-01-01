<script lang="ts">
import type { Reward } from "../scripts/store";

// What a piece shows. It flips to change its face when the side is another one
export interface Face {
  side: string;
  label: string;
  isPressed?: boolean;
  optionIcon?: string;
  reward?: Reward;
  game?: { icon: string; state: "off" | "claiming" | "claimed" | "failed" };
}
</script>

<script setup lang="ts">
import { nextTick, ref, shallowRef, useTemplateRef, watch } from "vue";
import RewardImage from "./RewardImage.vue";
import StatusSeal from "./StatusSeal.vue";

const props = defineProps<{
  face: Face;
  flipDelay: number;
  flipDirection: number;
}>();

const button = useTemplateRef("button");
const shownFace = shallowRef(props.face);
const hasFlipped = ref(false);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let isFlipping = false;

watch(
  () => props.face,
  async () => {
    if (isFlipping) return; // It will catch up when the current flip ends
    isFlipping = true;
    while (shownFace.value !== props.face) {
      if (needsFlip(shownFace.value, props.face)) await flip();
      else shownFace.value = props.face;
    }
    isFlipping = false;
  },
);

function needsFlip(from: Face, to: Face): boolean {
  const isClaimOver =
    from.game?.state === "claiming" && /claimed|failed/.test(to.game?.state ?? "");
  return !reducedMotion.matches && (from.side !== to.side || isClaimOver);
}

async function flip(): Promise<void> {
  const firstHalf = rotate(0, 90, "ease-in");
  await firstHalf.finished;
  shownFace.value = props.face;
  hasFlipped.value = true;
  await nextTick();
  const secondHalf = rotate(-90, 0, "ease-out");
  firstHalf.cancel();
  await secondHalf.finished;
  secondHalf.cancel();
}

function rotate(from: number, to: number, easing: string): Animation {
  // The grid is rotated, and this makes the pieces spin around the vertical axis of the screen
  const keyframes = [from, to].map((angle) => ({
    transform: `rotate(-45deg) perspective(420px) rotateY(${angle * props.flipDirection}deg) rotate(45deg)`,
  }));
  return button.value!.animate(keyframes, {
    duration: 125,
    delay: props.flipDelay,
    easing,
    fill: "both",
  });
}
</script>

<template>
  <button
    ref="button"
    type="button"
    class="piece"
    :class="[
      shownFace.game?.state,
      {
        reward: shownFace.reward,
        selected: shownFace.optionIcon && shownFace.isPressed,
        flipped: hasFlipped,
      },
    ]"
    :aria-label="shownFace.label"
    :aria-pressed="shownFace.isPressed"
  >
    <span class="upright">
      <span v-if="shownFace.optionIcon" class="option size-[25px]" :class="shownFace.optionIcon" />
      <RewardImage v-else-if="shownFace.reward" class="size-[64%]" :reward="shownFace.reward" />
      <template v-else-if="shownFace.game">
        <img class="tinted" :src="shownFace.game.icon" alt="" />
        <img class="original" :src="shownFace.game.icon" alt="" />
        <StatusSeal v-if="shownFace.game.state === 'claimed'" class="mark" status="success" />
        <StatusSeal v-if="shownFace.game.state === 'failed'" class="mark" status="error" />
      </template>
    </span>
  </button>
</template>

<style scoped>
.piece {
  position: absolute;
  inset: 0;
  overflow: clip;
  isolation: isolate;
  border-radius: 10px;
  background: var(--piece);
  transition: scale 0.16s;
}

.piece:hover,
.piece:focus-visible {
  z-index: 2;
  scale: 1.06;
}

.piece:active {
  scale: 0.96;
}

.piece::after {
  position: absolute;
  inset: 0;
  z-index: 3;
  border: 1px solid transparent;
  border-radius: inherit;
  content: "";
}

.upright {
  position: absolute;
  inset: -20.72%;
  display: grid;
  place-items: center;
  rotate: -45deg;
  transition: background 0.35s;
}

.upright > img:is(.tinted, .original) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  translate: 0 2%;
  scale: 1.13;
  transition:
    opacity 0.35s,
    filter 0.35s;
}

.upright > .tinted {
  filter: grayscale(1) contrast(1.2) brightness(1.05);
  mix-blend-mode: multiply;
  opacity: 0;
}

.reward {
  background: var(--piece-reward);
}

.option {
  color: var(--muted);
}

.selected {
  background: var(--primary);
}

.selected .option {
  color: #fff;
}

.off .original {
  filter: grayscale(1);
  opacity: var(--disabled-opacity);
}

.claiming {
  animation: claiming 0.8s ease-in-out infinite alternate;
}

.claiming .upright {
  background: color-mix(in oklab, var(--primary), #fff 20%);
}

.claiming .tinted {
  opacity: 0.82;
}

.claiming .original {
  opacity: 0;
}

.claimed::after,
.failed::after {
  border-color: var(--piece-border);
}

.failed {
  background: var(--error);
}

.failed .original {
  filter: grayscale(0.5);
  opacity: 0.72;
}

.piece .mark {
  position: absolute;
  bottom: 5.5%;
  left: 50%;
  z-index: 3;
  margin-left: -0.5em;
  font-size: 21px;
}

/* Not when the popup opens, it would look like the rewards have just been claimed */
.flipped .mark {
  animation: mark 0.3s cubic-bezier(0.2, 1.6, 0.4, 1);
}

.piece .mark::before {
  box-shadow: 0 0 0 2px var(--background);
}

@keyframes claiming {
  to {
    filter: brightness(1.35);
  }
}

@keyframes mark {
  from {
    scale: 0;
  }
}
</style>
