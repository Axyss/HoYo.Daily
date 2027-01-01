import { reactive } from "vue";
import { listenMessage, MessageType, sendMessage } from "./messaging.ts";
import { getStorage, setStorage } from "./storage.ts";
import { happenedMoreThanADayAgo } from "./utils.ts";
import genshinIcon from "../assets/genshin-icon.webp";
import hsrIcon from "../assets/hsr-icon.webp";
import zzzIcon from "../assets/zzz-icon.webp";
import hi3rdIcon from "../assets/hi3rd-icon.webp";
import totIcon from "../assets/tot-icon.webp";
import ppIcon from "../assets/pp-icon.webp";

export type ClaimState = "pending" | "claiming" | "claimed" | "error";

export interface Game {
  name: string; // Must match the name in claimable.ts
  icon: string;
  enabled: boolean;
  state: ClaimState;
  error: string | null;
}

function createGame(name: string, icon: string): Game {
  return { name, icon, enabled: false, state: "pending", error: null };
}

export const games = reactive([
  createGame("Genshin Impact", genshinIcon),
  createGame("Honkai Star Rail", hsrIcon),
  createGame("Zenless Zone Zero", zzzIcon),
  createGame("Honkai Impact 3rd", hi3rdIcon),
  createGame("Tears of Themis", totIcon),
  createGame("Petit Planet", ppIcon),
]);

export const stateIcons: Record<ClaimState, string> = {
  pending: "icon-[lucide--circle-dashed]",
  claiming: "loading loading-spinner text-info",
  claimed: "icon-[lucide--circle-check-big] text-success",
  error: "icon-[lucide--circle-x] text-error",
};

export function getErrorText(game: Game): string {
  return game.error || "An error occurred";
}

export function getStatusText(game: Game): string {
  if (!game.enabled) return "Off";
  switch (game.state) {
    case "claiming":
      return "Claiming...";
    case "claimed":
      return "Claimed today";
    case "error":
      return getErrorText(game);
    default:
      return "Not claimed";
  }
}

export async function loadGames(): Promise<void> {
  const defaultSettings = { enabled: false, lastClaim: 0, lastError: null };
  await Promise.all(
    games.map(async (game) => {
      // Upgrades internal settings if necessary
      const settings = { ...defaultSettings, ...(await getStorage(game.name)) };
      await setStorage(game.name, settings);

      game.enabled = settings.enabled;
      game.error = settings.lastError;
      if (settings.lastError) game.state = "error";
      else game.state = happenedMoreThanADayAgo(settings.lastClaim) ? "pending" : "claimed";
    }),
  );
}

export async function toggleGame(game: Game): Promise<void> {
  game.enabled = !game.enabled;
  // The rest of the settings may have been updated by background.ts since the popup was opened
  await setStorage(game.name, { enabled: game.enabled });
  // Triggers a claim when enabling a game
  if (game.enabled) {
    await sendMessage({ type: MessageType.UI_CLAIM, target: game.name });
  }
}

function getTargets(target: string): Game[] {
  return games.filter(({ name }) => target === "all" || target === name);
}

listenMessage(MessageType.CLAIMING, async ({ target }) => {
  for (const game of getTargets(target)) {
    if (game.enabled && game.state !== "claimed") game.state = "claiming";
  }
});

listenMessage(MessageType.CLAIM_SUCCESS, async ({ target }) => {
  for (const game of getTargets(target)) {
    game.state = "claimed";
    game.error = null;
  }
});

listenMessage(MessageType.CLAIM_ERROR, async ({ target, content }) => {
  for (const game of getTargets(target)) {
    game.state = "error";
    game.error = content;
  }
});
