import {
  getMinutesUntilNextMidnightUTC8,
  getSecondsSinceLastMidnightUTC8,
  happenedMoreThanADayAgo,
  LOGIN_ERROR,
  NotificationState,
} from "./utils.ts";
import dayjs from "dayjs";
import { listenMessage, MessageType, sendMessage } from "./messaging.ts";
import { addHistoryEntry, getStorage, setStorage } from "./storage.ts";
import { gameInstances } from "./claimable.ts";

const DAILY_ALARM_NAME: string = "daily-claim-alarm";
const INSTANT_ALARM_NAME: string = "instant-claim-alarm";
const RETRY_ALARM_NAME: string = "retry-claim-alarm";
const RETRY_DELAY_MINUTES: number = 5;

// Browser listeners
chrome.runtime.onInstalled.addListener(async (detail) => {
  console.log("[background.ts]: Extension installed", detail);
  setTimeout(async () => {
    await scheduleAlarm(INSTANT_ALARM_NAME, { when: dayjs().unix() });
  }, 3000);
});

chrome.runtime.onStartup.addListener(async () => {
  console.log("[background.ts]: Extension started");
  setTimeout(async () => {
    await scheduleAlarm(INSTANT_ALARM_NAME, { when: dayjs().unix() });
  }, 3000);
});

// Firefox-specific handler for missed alarms
if (navigator.userAgent.includes("Firefox")) {
  console.log("[background.ts]: Firefox detected, falling back to Idle API");
  chrome.idle.setDetectionInterval(120);

  chrome.idle.onStateChanged.addListener(async (state) => {
    if (state === "active") {
      console.log("[background.ts]: User is active, scheduling instant claim alarm");
      await scheduleAlarm(INSTANT_ALARM_NAME, { when: dayjs().unix() });
    }
  });
}

// Alarm handling
async function scheduleAlarm(alarmName: string, alarmInfo: object) {
  const existingAlarm = await chrome.alarms.get(alarmName);
  if (existingAlarm == null) {
    await chrome.alarms.create(alarmName, alarmInfo);
    console.log(`[background.ts]: Scheduling ${alarmName}`);
  }
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log(`[background.ts]: Alarm triggered: ${alarm.name}`);
  // They go first because the browser could stop the service worker in the middle of a claim
  await scheduleAlarm(DAILY_ALARM_NAME, {
    delayInMinutes: getMinutesUntilNextMidnightUTC8(),
  });
  try {
    if (!(await getStorage("Settings")).autoClaimEnabled) {
      console.log(`[background.ts]: Auto-claim is disabled, skipping automatic claim process`);
      return;
    }
    await scheduleAlarm(RETRY_ALARM_NAME, { delayInMinutes: RETRY_DELAY_MINUTES });
    await queueClaim();
  } catch (error) {
    console.error("[background.ts]: Unexpected error", error);
  }
});

// Claiming logic
let lastClaim: Promise<unknown> = Promise.resolve();

// Claims run one at a time, otherwise two of them could claim the same game at once
function queueClaim(onlyIncludeGames: string[] = [], silent: boolean = false): Promise<boolean> {
  const claim = lastClaim.then(() => claimSelectedGames(onlyIncludeGames, silent));
  lastClaim = claim.catch(() => {});
  return claim;
}

async function claimSelectedGames(onlyIncludeGames: string[], silent: boolean) {
  let success = 0,
    failed = 0;

  // Won't work well if onlyIncludeGames.length > 1 (Not a problem for now)
  await sendMessage({
    type: MessageType.CLAIMING,
    target: onlyIncludeGames.length === 0 ? "all" : onlyIncludeGames.join(""),
  });

  let isHoyolabUnreachable = false;
  for (const game of gameInstances) {
    const gameSettings = await getStorage(game.name);
    if (!gameSettings?.enabled) continue;
    if (!happenedMoreThanADayAgo(gameSettings.lastClaim ?? 0)) continue;
    if (onlyIncludeGames.length > 0 && !onlyIncludeGames.includes(game.name)) continue;

    console.log(`[background.ts]: Attempting to claim rewards for ${game.name}`);
    const response = await game.claimRewards().catch((error) => {
      console.error(`[background.ts]: Request failed for ${game.name}`, error);
      return null;
    });
    console.log(`[background.ts]: Claim response for ${game.name}:`, response);

    if (!response) {
      // No need to notify it, it happens when the computer wakes up before its connection does
      isHoyolabUnreachable = true;
      failed++;
      await claimError(game.name, "Couldn't reach HoYoLAB", true);
    } else if (response.retcode >= 0 || response.retcode === -5003) {
      success++;
      await addHistoryEntry({
        game: game.name,
        itemIndex: (await game.getClaimCount().catch(() => -1)) - 1,
        timestamp: dayjs().unix(),
      });
      await claimSuccess(game.name);
    } else if (response.retcode === -100) {
      failed++;
      await claimError(game.name, LOGIN_ERROR, silent);
    } else {
      failed++;
      await claimError(game.name, response.message, silent);
    }
  }
  if (isHoyolabUnreachable) {
    await scheduleAlarm(RETRY_ALARM_NAME, { delayInMinutes: RETRY_DELAY_MINUTES });
  } else {
    await chrome.alarms.clear(RETRY_ALARM_NAME);
  }
  await sendMessage({ type: MessageType.HISTORY_UPDATE });
  return success > 0 && failed === 0;
}

async function claimSuccess(gameTitle: string) {
  console.log(`[background.ts]: Successfully claimed rewards for ${gameTitle}`);
  await setStorage(gameTitle, {
    lastClaim: dayjs().unix() - getSecondsSinceLastMidnightUTC8(),
    lastError: null,
  });
  await sendMessage({ type: MessageType.CLAIM_SUCCESS, target: gameTitle });

  const notificationSetting = (await getStorage("Settings")).notificationState;
  if (NotificationState.ENABLED === notificationSetting) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: "HoYoDaily - Daily Rewards",
      message: `✅ Successfully claimed rewards for ${gameTitle}!`,
    });
  }
}

async function claimError(gameTitle: string, errorMessage: string, silent: boolean) {
  console.error(
    `[background.ts]: Failed to claim rewards for ${gameTitle}. Error: ${errorMessage}`,
  );
  await setStorage(gameTitle, { lastError: errorMessage });
  await sendMessage({
    type: MessageType.CLAIM_ERROR,
    target: gameTitle,
    content: errorMessage,
  });

  if (silent) return;
  const notificationSetting =
    (await getStorage("Settings")).notificationState ?? NotificationState.MINIMAL;
  if ([NotificationState.ENABLED, NotificationState.MINIMAL].includes(notificationSetting)) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: "HoYoDaily - Daily Rewards",
      message: `⚠️ Oops! We encountered an error while claiming rewards for ${gameTitle}.\n\nReason: ${errorMessage}.`,
    });
  }
}

// Message listeners
listenMessage(MessageType.UI_CLAIM, async (response) => {
  if ((await getStorage("Settings")).autoClaimEnabled) {
    console.log("[background.ts]: Claiming due UI interaction");
    const onlyIncludeGames = response.target === "all" ? [] : [response.target];
    await queueClaim(onlyIncludeGames, response.content?.silent);
  }
});

listenMessage(MessageType.MANUAL_CLAIM, async () => {
  console.log("[background.ts]: Claiming manually");
  if (await queueClaim()) {
    // No errors occurred
    await sendMessage({ type: MessageType.MANUAL_CLAIM_SUCCESS });
  } else {
    await sendMessage({ type: MessageType.MANUAL_CLAIM_ERROR });
  }
});
