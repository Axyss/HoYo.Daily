<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import dayjs from "dayjs";
import confetti from "canvas-confetti";
import DiamondCore, { type Message } from "./components/DiamondCore.vue";
import DiamondPiece, { type Face } from "./components/DiamondPiece.vue";
import { getLayout } from "./scripts/layouts.ts";
import { listenMessage, MessageType } from "./scripts/messaging.ts";
import { options } from "./scripts/options.ts";
import { setStorage } from "./scripts/storage.ts";
import {
  claimGames,
  firstDay,
  type Game,
  games,
  getReward,
  refreshGames,
  refreshRewards,
  settings,
  today,
  updateSettings,
} from "./scripts/store.ts";
import { getSecondsUntilNextMidnightUTC8, LOGIN_ERROR } from "./scripts/utils.ts";

const extensionVersion = chrome.runtime.getManifest().version;
const hints = {
  version: { title: `Version ${extensionVersion}`, description: "See what's new" },
  issues: { title: "Report an issue", description: "Opens GitHub" },
};

const isSettingsOpen = ref(false);
const daysBack = ref(0);
const flipDirection = ref(1);
const pointed = ref<number | keyof typeof hints | null>(null); // Piece or link under the pointer
const wasJustToggled = ref(false);
const revealed = ref<Game[] | null>(null); // Games whose reward of today has already been revealed
const confettiCanvas = useTemplateRef("confetti-canvas");
let pointedTimeout: number;
let pendingToggles = 0;
let justClaimedGames: Game[] = [];
let lastWheel = 0;

const enabledGames = computed(() => games.filter((game) => game.enabled));
const failedGames = computed(() => enabledGames.value.filter((game) => game.state === "failed"));
const isLoginNeeded = computed(() => failedGames.value.some((game) => game.error === LOGIN_ERROR));
const layout = computed(() => getLayout(isSettingsOpen.value ? options.length : games.length));

// Pieces
const faces = computed<Face[]>(() => (isSettingsOpen.value ? getOptionFaces() : getGameFaces()));

function getOptionFaces(): Face[] {
  return options.map((option) => ({
    side: "option",
    label: option.title,
    isPressed: settings[option.setting] === option.value,
    optionIcon: option.icon,
  }));
}

function getGameFaces(): Face[] {
  return games.map((game) => {
    const reward = getReward(game.name, today.value - daysBack.value);
    if (reward && (daysBack.value || revealed.value?.includes(game))) {
      const side = `reward ${daysBack.value}`;
      return { side, label: `${game.name}: ${reward.text}`, reward };
    }
    if (daysBack.value) {
      const side = `nothing ${daysBack.value}`;
      return { side, label: game.name, game: { icon: game.icon, state: "off" } };
    }
    return {
      side: "game",
      label: game.name,
      isPressed: game.enabled,
      game: { icon: game.icon, state: game.enabled ? game.state : "off" },
    };
  });
}

// Messages
const message = computed<Message>(() => {
  if (typeof pointed.value === "string") {
    const { title, description } = hints[pointed.value];
    return { lines: toLines(title, description) };
  }
  if (isSettingsOpen.value) return getSettingsMessage();
  if (daysBack.value) return getHistoryMessage();
  return getTodayMessage();
});

function toLines(title: string, description: string = ""): Message["lines"] {
  return [
    { size: "medium", text: title },
    { size: "small", text: description },
  ];
}

function getSettingsMessage(): Message {
  if (typeof pointed.value === "number") {
    const option = options[pointed.value];
    return { icon: option.icon, lines: toLines(option.title, option.description) };
  }
  const [notifications, theme] = options.filter(
    (option) => settings[option.setting] === option.value,
  );
  return {
    lines: [
      { size: "small", text: "Notifications" },
      { size: "medium", text: notifications.shortTitle },
      { size: "small", text: "Theme", isSeparated: true },
      { size: "medium", text: theme.shortTitle },
    ],
  };
}

function getHistoryMessage(): Message {
  const day = today.value - daysBack.value;
  if (typeof pointed.value === "number") {
    const game = games[pointed.value].name;
    const reward = getReward(game, day);
    if (!reward) return { lines: toLines(game, "Nothing claimed") };
    return { reward, lines: toLines(reward.text, game) };
  }
  const date = dayjs.utc(day * 86400 * 1000);
  return {
    action: "Back to today",
    hasArrows: true,
    lines: [
      { size: "small", text: date.format("dddd") },
      { size: "huge", text: date.format("D") },
      { size: "medium", text: date.format("MMMM") },
    ],
  };
}

function getTodayMessage(): Message {
  if (typeof pointed.value === "number") return getGameMessage(games[pointed.value]);
  if (revealed.value) {
    const lastGame = revealed.value[revealed.value.length - 1];
    const reward = lastGame && getReward(lastGame.name, today.value);
    const action = "Skip";
    if (!reward) return { action, lines: [{ size: "medium", text: "Today's rewards" }] };
    return {
      action,
      reward,
      lines: [
        { size: "big", text: reward.amount },
        { size: "small", text: reward.name },
      ],
    };
  }
  if (!enabledGames.value.length) {
    return {
      isDimmed: true,
      lines: toLines("Pick your games", "Daily rewards, claimed for you"),
    };
  }
  if (enabledGames.value.some((game) => game.state === "claiming")) {
    return { lines: [{ size: "medium", text: "Claiming…" }] };
  }
  if (failedGames.value.length) return getErrorMessage();
  return {
    hasArrows: true,
    level: 1 - (getSecondsUntilNextMidnightUTC8() % 86400) / 86400,
    lines: [
      { size: "small", text: "All claimed", isDone: true },
      { size: "countdown" },
      { size: "small", text: "until new rewards" },
    ],
  };
}

function getGameMessage(game: Game): Message {
  if (!game.enabled) {
    const description = wasJustToggled.value ? "Turned off" : "Click to turn on";
    return { lines: toLines(game.name, description) };
  }
  if (game.state === "claiming") return { lines: toLines(game.name, "Claiming…") };
  if (game.state === "failed") {
    return { seal: "error", isDimmed: true, lines: toLines(game.name, game.error) };
  }
  const reward = getReward(game.name, today.value);
  return { reward, lines: toLines(game.name, reward?.text ?? "Claimed") };
}

function getErrorMessage(): Message {
  const count = failedGames.value.length;
  const subject = count === 1 ? failedGames.value[0].name : `${count} games`;
  const title = isLoginNeeded.value ? "Log in to\nHoYoLAB" : "Try again";
  const icon = isLoginNeeded.value ? "icon-[lucide--arrow-up-right]" : "icon-[lucide--rotate-cw]";
  return {
    action: title,
    hasArrows: true,
    isDimmed: true,
    seal: "error",
    lines: [
      { size: "medium", text: title, icon },
      { size: "small", text: `Couldn't claim ${subject}` },
    ],
  };
}

// Actions
function point(target: typeof pointed.value): void {
  clearTimeout(pointedTimeout);
  if (pointed.value !== target) wasJustToggled.value = false;
  pointed.value = target;
}

// Only when it gets the focus with the keyboard, a click also focuses it
function pointIfFocused(target: typeof pointed.value, event: FocusEvent): void {
  if ((event.target as HTMLElement).matches(":focus-visible")) point(target);
}

function stopPointing(delay: number = 90): void {
  clearTimeout(pointedTimeout);
  pointedTimeout = window.setTimeout(() => point(null), delay);
}

function pressPiece(index: number, event: MouseEvent): void {
  if (revealed.value) return skipReveal();
  point(index);
  if (isSettingsOpen.value) {
    const { setting, value } = options[index];
    updateSettings({ [setting]: value });
  } else if (!daysBack.value) {
    wasJustToggled.value = true;
    toggleGame(games[index]);
  }
  // Touchscreens don't have a pointer that leaves the piece
  if ((event as PointerEvent).pointerType === "touch") stopPointing(1600);
}

async function toggleGame(game: Game): Promise<void> {
  game.enabled = !game.enabled;
  await setStorage(game.name, { enabled: game.enabled });
  if (!game.enabled || game.state === "claimed") return;

  game.state = "claiming";
  pendingToggles++;
  await claimGames(game.name);
  pendingToggles--;
}

function pressCore(): void {
  if (revealed.value) skipReveal();
  else if (daysBack.value) changeDay(-daysBack.value);
  else if (isLoginNeeded.value) openTab("https://www.hoyolab.com/");
  else claimGames();
}

function toggleSettings(): void {
  skipReveal();
  point(null);
  flipDirection.value = 1;
  daysBack.value = 0;
  isSettingsOpen.value = !isSettingsOpen.value;
}

function changeDay(days: number): void {
  const target = daysBack.value + days;
  if (isSettingsOpen.value || target < 0 || target > today.value - firstDay.value) return;
  skipReveal();
  point(null);
  flipDirection.value = Math.sign(days);
  daysBack.value = target;
}

function openTab(url: string): void {
  chrome.tabs.create({ url });
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "ArrowLeft") changeDay(1);
  else if (event.key === "ArrowRight") changeDay(-1);
  else if (event.key === "Escape" && isSettingsOpen.value) toggleSettings();
  else if (event.key === "Escape" && daysBack.value) changeDay(-daysBack.value);
  else return;
  event.preventDefault(); // Otherwise Escape would close the popup
}

function onWheel(event: WheelEvent): void {
  if (!daysBack.value || Math.abs(event.deltaY) < 5 || Date.now() - lastWheel < 260) return;
  lastWheel = Date.now();
  changeDay(Math.sign(event.deltaY));
}

// Reveals one by one the rewards that have just been claimed with the popup open
async function revealRewards(claimedGames: Game[]): Promise<void> {
  const gamesToReveal = claimedGames.filter((game) => getReward(game.name, today.value)?.icon);
  if (!gamesToReveal.length || isSettingsOpen.value || daysBack.value || revealed.value) return;

  revealed.value = [];
  for (const game of gamesToReveal) {
    new Image().src = getReward(game.name, today.value)!.icon!; // Preloads it
  }
  await wait(900);
  for (const game of gamesToReveal) {
    if (!revealed.value) return;
    revealed.value.push(game);
    await wait(550);
  }
  await wait(450);
  if (!revealed.value) return;
  skipReveal();
  if (!failedGames.value.length) throwConfetti();
}

function skipReveal(): void {
  revealed.value = null;
}

function throwConfetti(): void {
  confetti.create(confettiCanvas.value!, {
    resize: true,
    useWorker: false, // CSP rules do not allow worker usage on Firefox
    disableForReducedMotion: true,
  })({
    particleCount: 70,
    spread: 360,
    startVelocity: 22,
    ticks: 90,
    origin: { y: 0.45 },
    colors: ["#7033ff", "#9f7bff", "#cbb8ff", "#05df72", "#ffc940"],
    shapes: [confetti.shapeFromPath("M50 0 100 50 50 100 0 50Z")],
  });
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Claims made in the background
listenMessage(MessageType.CLAIMING, async ({ target }) => {
  await refreshGames();
  for (const game of failedGames.value) {
    if (target === "all" || target === game.name) game.state = "claiming";
  }
});

listenMessage(MessageType.CLAIM_SUCCESS, async ({ target }) => {
  await refreshRewards();
  const game = games.find((game) => game.name === target)!;
  game.state = "claimed";
  justClaimedGames.push(game);
});

listenMessage(MessageType.CLAIM_ERROR, async ({ target, content }) => {
  Object.assign(games.find((game) => game.name === target)!, { state: "failed", error: content });
});

listenMessage(MessageType.HISTORY_UPDATE, async () => {
  await refreshGames();
  if (!pendingToggles) revealRewards(justClaimedGames);
  justClaimedGames = [];
});

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  if (enabledGames.value.some((game) => game.state !== "claimed")) claimGames();
});
</script>

<template>
  <!-- Chrome sets its own font on the body, and sizes the popup after anything that overflows it -->
  <main
    class="relative size-full overflow-clip font-sans select-none"
    :style="{ '--grid-offset': `${layout.offset}px` }"
    @wheel="onWheel"
  >
    <div class="grid-area backdrop" />

    <h1 class="absolute top-3 left-4.5 z-1 text-base/7 font-bold tracking-tight">HoYoDaily</h1>
    <button
      type="button"
      class="text-muted hover:text-link absolute top-2 right-2.5 z-1 flex size-9 items-center justify-center duration-150"
      :aria-label="isSettingsOpen ? 'Close settings' : 'Settings'"
      :aria-expanded="isSettingsOpen"
      @click="toggleSettings()"
    >
      <span
        class="size-5"
        :class="isSettingsOpen ? 'icon-[lucide--x]' : 'icon-[lucide--settings]'"
      />
    </button>

    <div class="grid-area pieces">
      <DiamondCore
        :style="{ gridArea: layout.core }"
        :message="message"
        :scale="layout.scale"
        :has-previous-day="today - daysBack > firstDay"
        :has-next-day="daysBack > 0"
        @press="pressCore()"
        @previous-day="changeDay(1)"
        @next-day="changeDay(-1)"
      />
      <div
        v-for="(face, index) in faces"
        :key="index"
        class="cell"
        :style="{ gridArea: layout.pieces[index].join(' / '), '--index': index }"
      >
        <DiamondPiece
          :face="face"
          :flip-delay="revealed?.length ? 0 : index * 14"
          :flip-direction="flipDirection"
          @click="pressPiece(index, $event)"
          @pointerenter="$event.pointerType === 'mouse' && point(index)"
          @pointerleave="$event.pointerType === 'mouse' && stopPointing()"
          @focus="pointIfFocused(index, $event)"
          @blur="stopPointing()"
        />
      </div>
    </div>

    <button
      type="button"
      class="text-muted hover:text-link absolute bottom-2.5 left-4.5 z-1 flex h-7 items-center gap-1.25 text-xs font-medium duration-150"
      @click="openTab('https://github.com/Axyss/HoYo.Daily/releases')"
      @pointerenter="point('version')"
      @pointerleave="stopPointing()"
      @focus="pointIfFocused('version', $event)"
      @blur="stopPointing()"
    >
      <span class="icon-[lucide--box] size-3.5" />
      {{ extensionVersion }}
    </button>
    <button
      type="button"
      class="text-muted hover:text-link absolute right-2.5 bottom-1.5 z-1 flex size-9 items-center justify-center duration-150"
      :aria-label="hints.issues.title"
      @click="openTab('https://github.com/Axyss/HoYo.Daily/issues')"
      @pointerenter="point('issues')"
      @pointerleave="stopPointing()"
      @focus="pointIfFocused('issues', $event)"
      @blur="stopPointing()"
    >
      <span class="icon-[lucide--bug] size-4" />
    </button>

    <p class="sr-only" role="status">{{ message.lines.map((line) => line.text).join(" ") }}</p>
    <canvas ref="confetti-canvas" class="pointer-events-none absolute inset-0 z-10 size-full" />
  </main>
</template>

<style scoped>
/* The diamonds are a square grid rotated 45 degrees, whose contents are rotated back */
.grid-area {
  position: absolute;
  top: 64px;
  left: 64px;
  width: 232px;
  height: 232px;
  rotate: 45deg;
  translate: 0 var(--grid-offset);
}

.pieces {
  display: grid;
  grid-template: repeat(4, minmax(0, 1fr)) / repeat(4, minmax(0, 1fr));
  gap: 5px;
}

/* Same grid as the pieces, but it goes on until the borders of the popup */
.backdrop {
  background: radial-gradient(circle, var(--backdrop-center) 20%, var(--backdrop-edge) 48%);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='59.25' height='59.25'%3E%3Crect width='54.25' height='54.25' rx='10'/%3E%3C/svg%3E");
}

.grid-area.backdrop {
  top: calc(64px - 3 * 59.25px);
  left: calc(64px - 3 * 59.25px);
  width: calc(232px + 6 * 59.25px);
  height: calc(232px + 6 * 59.25px);
}

.core {
  animation: appear 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.cell {
  position: relative;
  animation: appear 0.3s cubic-bezier(0.2, 1.3, 0.4, 1) backwards;
  animation-delay: calc(90ms + var(--index) * 26ms);
}

@keyframes appear {
  from {
    scale: 0.4;
    opacity: 0;
  }
}
</style>
