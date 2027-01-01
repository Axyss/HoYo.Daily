<script lang="ts">
import type { Reward } from "../scripts/store";

// What the big diamond says
export interface Message {
  lines: {
    text?: string;
    size: "small" | "medium" | "big" | "huge" | "countdown";
    icon?: string;
    isDone?: boolean;
    isSeparated?: boolean;
  }[];
  icon?: string;
  seal?: "success" | "error";
  reward?: Reward;
  action?: string; // What a click on it does, if anything
  isDimmed?: boolean;
  hasArrows?: boolean;
  level?: number; // How full it is, from 0 to 1
}
</script>

<script setup lang="ts">
import { computed } from "vue";
import Countdown from "./Countdown.vue";
import RewardImage from "./RewardImage.vue";
import StatusSeal from "./StatusSeal.vue";

const props = defineProps<{
  message: Message;
  scale: number;
  hasPreviousDay: boolean;
  hasNextDay: boolean;
}>();

const emit = defineEmits<{
  press: [];
  previousDay: [];
  nextDay: [];
}>();

const messageKey = computed(() => {
  const { lines, icon, reward } = props.message;
  return [icon, reward?.icon, ...lines.map((line) => line.text)].join();
});
</script>

<template>
  <div class="core" :class="{ dimmed: props.message.isDimmed }" :style="{ '--scale': props.scale }">
    <span class="upright">
      <span class="level" :style="{ transform: `scaleY(${props.message.level ?? 1})` }" />
      <span :key="messageKey" class="message" :class="{ 'has-reward': props.message.reward }">
        <span v-if="props.message.reward" class="reward">
          <RewardImage class="size-[65%]" :reward="props.message.reward" />
        </span>
        <StatusSeal v-if="props.message.seal" class="status" :status="props.message.seal" />
        <span v-if="props.message.icon" class="icon" :class="props.message.icon" />
        <template v-for="(line, index) in props.message.lines" :key="index">
          <Countdown v-if="line.size === 'countdown'" class="big" />
          <span v-else :class="[line.size, { done: line.isDone, 'mt-3.5': line.isSeparated }]">
            <StatusSeal v-if="line.isDone" status="success" />
            {{ line.text }}<span v-if="line.icon" class="ml-1" :class="line.icon" />
          </span>
        </template>
      </span>
    </span>

    <button
      v-if="props.message.action"
      type="button"
      class="action"
      :aria-label="props.message.action"
      @click="emit('press')"
    />

    <span v-if="props.message.hasArrows" class="upright arrows">
      <button
        v-if="props.hasPreviousDay"
        type="button"
        class="previous"
        aria-label="Previous day"
        @click="emit('previousDay')"
      >
        <span class="icon-[lucide--chevron-left]" />
      </button>
      <button
        v-if="props.hasNextDay"
        type="button"
        class="next"
        aria-label="Next day"
        @click="emit('nextDay')"
      >
        <span class="icon-[lucide--chevron-right]" />
      </button>
    </span>
  </div>
</template>

<style scoped>
.core {
  position: relative;
  overflow: clip;
  border-radius: 17px;
  background: var(--primary-dark);
  color: #fff;
  transition:
    scale 0.18s,
    filter 0.18s,
    background 0.3s;
}

.core:has(.action:hover) {
  filter: brightness(1.1);
}

.core:has(.action:active) {
  scale: 0.97;
}

.dimmed {
  background: var(--piece);
  color: var(--foreground);
}

.upright {
  position: absolute;
  inset: -20.72%;
  display: grid;
  place-items: center;
  rotate: -45deg;
  pointer-events: none;
}

.level {
  position: absolute;
  inset: 0;
  transform-origin: bottom;
  background: var(--primary);
  transition: transform 0.7s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.dimmed .level {
  opacity: 0;
}

.message {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 70%;
  text-align: center;
  animation: message 0.2s ease-out;
}

/* There is less room for the text at the bottom of the diamond, so the image pushes it up */
.has-reward {
  translate: 0 calc(-17px * var(--scale));
}

.small {
  max-width: calc(150px * var(--scale));
  font-size: max(11px, calc(13px * var(--scale)));
  font-weight: 500;
  line-height: 1.28;
  text-wrap: balance;
  white-space: pre-line;
  opacity: 0.88;
}

.has-reward .small {
  max-width: calc(118px * var(--scale) + 2px);
}

.medium {
  font-size: max(12.5px, calc(17px * var(--scale)));
  font-weight: 650;
  line-height: 1.22;
  letter-spacing: -0.01em;
  text-wrap: balance;
  white-space: pre-line;
}

.medium > span {
  width: 15px;
  height: 15px;
  vertical-align: -1px;
}

.big {
  font-size: calc(33px * var(--scale));
  font-weight: 700;
  line-height: 1.16;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.huge {
  font-size: calc(70px * var(--scale));
  font-weight: 750;
  line-height: 1;
  letter-spacing: -0.045em;
  font-variant-numeric: tabular-nums;
}

.icon {
  width: calc(34px * var(--scale));
  height: calc(34px * var(--scale));
  margin-bottom: 8px;
}

.done {
  display: flex;
  gap: 5px;
  align-items: center;
}

.done > * {
  --success: #fff;
  --seal-content: var(--primary);
  font-size: 19px;
}

.status {
  margin-bottom: 6px;
  font-size: calc(40px * var(--scale));
}

.reward {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: calc(122px * var(--scale) - 30px);
  height: calc(122px * var(--scale) - 30px);
  margin: calc(-7px * var(--scale)) 0 calc(1px * var(--scale));
}

.reward::before {
  position: absolute;
  inset: 14.6%;
  rotate: 45deg;
  border-radius: 17%;
  background: color-mix(in oklab, var(--primary), #fff 20%);
  content: "";
}

.reward > * {
  position: relative;
}

.action {
  position: absolute;
  inset: 0;
  border-radius: inherit;
}

.action:focus-visible {
  outline-color: currentColor;
  outline-offset: -5px;
}

.arrows button {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  width: 31%;
  padding: 0 calc(18px * var(--scale));
  pointer-events: auto;
}

.arrows .previous {
  left: 0;
}

.arrows .next {
  right: 0;
  justify-content: flex-end;
}

.arrows span {
  width: calc(28px * var(--scale));
  height: calc(28px * var(--scale));
  opacity: 0.7;
  transition:
    opacity 0.15s,
    translate 0.15s;
}

.arrows button:is(:hover, :focus-visible) span {
  opacity: 1;
}

.previous:hover span {
  translate: -3px;
}

.next:hover span {
  translate: 3px;
}

@keyframes message {
  from {
    scale: 0.96;
    opacity: 0;
  }
}
</style>
