import { reactive, ref, watchEffect } from "vue";
import claimableItems from "../assets/claimable-items.json";
import { games as supportedGames } from "./games.ts";
import { MessageType, sendMessage } from "./messaging.ts";
import { getStorage, type HistoryGameDataEntry, setStorage } from "./storage.ts";
import { getCheckInDay, happenedMoreThanADayAgo, NotificationState } from "./utils.ts";

export enum Theme {
  LIGHT = "light",
  DARK = "black",
}

export interface Game {
  name: string;
  icon: string;
  enabled: boolean;
  state: "claiming" | "claimed" | "failed";
  error: string;
}

export interface Reward {
  text: string;
  name: string;
  amount: string;
  icon?: string;
  timestamp: number;
}

interface Settings {
  theme?: Theme; // The browser decides when there isn't one
  notificationState: NotificationState;
}

export const games = reactive<Game[]>(
  supportedGames.map((game) => ({ ...game, enabled: false, state: "claiming", error: "" })),
);
export const settings = reactive<Settings>({
  notificationState: NotificationState.MINIMAL,
});
export const today = ref(getCheckInDay());
export const firstDay = ref(today.value); // Oldest day with rewards in the history
const rewards = ref<Record<string, Reward>>({});

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
const preferredTheme = ref(getPreferredTheme());

function getPreferredTheme(): Theme {
  return prefersDark.matches ? Theme.DARK : Theme.LIGHT;
}

export async function loadStore(): Promise<void> {
  Object.assign(settings, await getStorage("Settings"));
  for (const game of games) game.enabled = (await getStorage(game.name)).enabled ?? false;
  await refreshGames();
  prefersDark.addEventListener("change", () => (preferredTheme.value = getPreferredTheme()));
  watchEffect(() => {
    document.documentElement.dataset.theme = settings.theme ?? preferredTheme.value;
  });
}

export async function updateSettings(newSettings: Partial<Settings>): Promise<void> {
  Object.assign(settings, newSettings);
  await setStorage("Settings", newSettings);
}

// Games
export async function refreshGames(): Promise<void> {
  await refreshRewards();
  for (const game of games) {
    const { lastClaim, lastError } = await getStorage(game.name);
    const isClaimed = !happenedMoreThanADayAgo(lastClaim ?? 0);
    game.state = isClaimed ? "claimed" : lastError ? "failed" : "claiming";
    game.error = lastError ?? "";
  }
}

export async function claimGames(target: string = "all"): Promise<void> {
  // The popup already shows the errors, no need to notify them too
  await sendMessage({ type: MessageType.UI_CLAIM, target, content: { silent: true } });
  await refreshGames();
}

// Rewards
export function getReward(game: string, day: number): Reward | undefined {
  return rewards.value[`${day} ${game}`];
}

export async function refreshRewards(): Promise<void> {
  const history: HistoryGameDataEntry[] = Object.values(await getStorage("History")).flat();
  const entries = history.sort((a, b) => a.timestamp - b.timestamp);
  today.value = getCheckInDay();
  firstDay.value = entries.length ? getCheckInDay(entries[0].timestamp) : today.value;
  rewards.value = Object.fromEntries(
    entries.map((entry) => [`${getCheckInDay(entry.timestamp)} ${entry.game}`, toReward(entry)]),
  );
}

function toReward({ game, itemIndex, timestamp }: HistoryGameDataEntry): Reward {
  const items: Record<string, { icon: string; name: string; cnt: number }[]> = claimableItems;
  const item = items[game]?.[itemIndex];
  // The claim worked, but HoYoLAB didn't tell which one of the rewards it was
  if (!item) return { text: "Reward claimed", name: "Reward claimed", amount: "", timestamp };

  const amount = `+${item.cnt.toLocaleString("en")}`;
  return { text: `${amount} ${item.name}`, name: item.name, amount, icon: item.icon, timestamp };
}
