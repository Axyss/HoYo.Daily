<script setup lang="ts">
import GameOption from "./components/GameOption.vue";
import ClaimButton from "./components/ClaimButton.vue";
import AutoClaimSetting from "./components/AutoClaimSetting.vue";
import NotificationDropdown from "./components/NotificationDropdown.vue";
import { onMounted, ref } from "vue";
import ThemeSelector from "./components/ThemeSelector.vue";
import HistoryTab from "./components/HistoryTab.vue";

// Firefox treats MV3 host_permissions as optional and leaves them OFF by
// default (Chrome grants them at install), so claims silently run without
// HoYoLAB cookies and every game reports "Log in to Hoyolab first".
const HOST_ORIGINS = { origins: ["https://hoyolab.com/*", "https://*.hoyolab.com/*"] };
const hasHostPermission = ref(true);

async function requestHostPermission(): Promise<void> {
  hasHostPermission.value = await chrome.permissions.request(HOST_ORIGINS);
}

onMounted(async () => {
  setTimeout(() => window.HSStaticMethods.autoInit(), 100);
  hasHostPermission.value = await chrome.permissions.contains(HOST_ORIGINS);
});

const extensionVersion = chrome.runtime.getManifest().version;
function getImageUrl(name: string, ext: string): string {
  return new URL(`./assets/${name}.${ext}`, import.meta.url).href;
}

function openGithubReleasesTab(): void {
  chrome.tabs.create({ url: "https://github.com/Axyss/HoYo.Daily/releases" });
}

function openGithubIssuesTab(): void {
  chrome.tabs.create({ url: "https://github.com/Axyss/HoYo.Daily/issues" });
}
</script>

<template>
  <header class="flex p-4">
    <div class="flex w-fit items-center gap-3">
      <div class="bg-primary flex h-8 w-8 items-center justify-center rounded-md">
        <div class="bg-primary-content h-4 w-4 rotate-45"></div>
      </div>
      <div class="flex items-center gap-2">
        <h1 class="text-base-content text-xl font-bold">HoYoDaily</h1>
      </div>
      <div
        @click="openGithubReleasesTab()"
        class="bg-primary/10 dark:bg-primary/20 text-primary border-primary/70 ml-auto cursor-pointer rounded-full border px-2 py-0.5 text-xs font-semibold duration-200 hover:shadow-[0_0_10px_rgba(0,0,0,0.15)] hover:shadow-[#7033ff]"
      >
        <span class="icon-[lucide--box] size-3.5 align-bottom" />
        {{ extensionVersion }}
      </div>
    </div>
    <Suspense>
      <template #default>
        <ThemeSelector />
      </template>
      <template #fallback>
        <div class="loading loading-spinner loading-sm" />
      </template>
    </Suspense>
  </header>

  <div class="divider" />

  <div v-if="!hasHostPermission" class="bg-warning/10 text-warning flex items-center gap-2 px-4 py-2 text-xs">
    <span class="icon-[lucide--shield-alert] size-4 shrink-0"></span>
    <span class="text-base-content/80">
      Your browser hasn't granted access to hoyolab.com, so check-ins can't use your login.
    </span>
    <button
      type="button"
      @click="requestHostPermission()"
      class="btn btn-text bg-warning/20 hover:bg-warning/40 text-base-content ml-auto shrink-0 rounded-md px-2 py-1 font-semibold"
    >
      Grant
    </button>
  </div>

  <nav class="tabs bg-base-200/60 space-x-2 px-2 py-2" role="tablist">
    <button
      type="button"
      class="btn btn-text text-base-content/50 active-tab:bg-primary active-tab:text-primary-content hover:text-primary active hover:bg-primary/20 flex-1 rounded-md"
      data-tab="#main-tab"
      role="tab"
    >
      <span class="icon-[lucide--gamepad-2] size-5"></span>
      <span class="font-semibold">Games</span>
    </button>
    <button
      type="button"
      class="btn btn-text text-base-content/50 active-tab:bg-primary active-tab:text-primary-content hover:text-primary hover:bg-primary/20 flex-1 rounded-md"
      data-tab="#history-tab"
      role="tab"
    >
      <span class="icon-[lucide--history] size-5"></span>
      <span class="font-semibold">History</span>
    </button>
  </nav>

  <div class="divider" />

  <!-- Tabs -->
  <main class="w-full">
    <!-- HistoryTab Tab Content -->
    <div
      id="history-tab"
      role="tabpanel"
      class="scrollbar scrollbar-thumb-primary scrollbar-w-1 hidden h-[410px] overflow-y-scroll p-4 pr-3 dark:h-[412px]"
    >
      <Suspense>
        <template #default>
          <HistoryTab />
        </template>
        <template #fallback>
          <div class="loading loading-spinner loading-sm" />
        </template>
      </Suspense>
    </div>

    <!-- Games Tab Content -->
    <div id="main-tab" role="tabpanel" class="mt-0 p-0">
      <Suspense>
        <template #default>
          <div class="scrollbar scrollbar-thumb-primary scrollbar-w-1 max-h-48.5 overflow-y-scroll">
            <GameOption name="Genshin Impact" :icon="getImageUrl('genshin-icon', 'webp')" />
            <div class="divider px-4" />
            <GameOption name="Honkai Star Rail" :icon="getImageUrl('hsr-icon', 'webp')" />
            <div class="divider px-4" />
            <GameOption name="Zenless Zone Zero" :icon="getImageUrl('zzz-icon', 'webp')" />
            <div class="divider px-4" />
            <GameOption name="Honkai Impact 3rd" :icon="getImageUrl('hi3rd-icon', 'webp')" />
            <div class="divider px-4" />
            <GameOption name="Tears of Themis" :icon="getImageUrl('tot-icon', 'webp')" />
            <div class="divider px-4" />
            <GameOption name="Petit Planet" :icon="getImageUrl('pp-icon', 'webp')" />
          </div>
        </template>
        <template #fallback>
          <div class="loading loading-spinner loading-sm" />
        </template>
      </Suspense>

      <div class="divider" />

      <!-- Auto Claim Section -->
      <div class="bg-base-200/60 px-4 py-3">
        <Suspense>
          <template #default>
            <AutoClaimSetting />
          </template>
          <template #fallback>
            <div class="loading loading-spinner loading-sm" />
          </template>
        </Suspense>
      </div>

      <div class="divider" />
      <ClaimButton />
    </div>
  </main>

  <div class="divider" />

  <footer
    class="text-base-content/60 dark:text-base-content/50 flex items-center justify-between px-4 py-2 text-xs"
  >
    <Suspense>
      <template #default>
        <NotificationDropdown />
      </template>
      <template #fallback>
        <div class="loading loading-spinner loading-sm" />
      </template>
    </Suspense>
    <div
      @click="openGithubIssuesTab()"
      class="hover:text-primary flex cursor-pointer items-center gap-1 duration-200"
    >
      <span class="icon-[lucide--github] size-3.5"></span>
      <span>Report an issue</span>
    </div>
  </footer>
</template>

<style scoped></style>
