import { createApp } from "vue";
import "./assets/style.css";
import App from "./App.vue";
import { loadStore } from "./scripts/store.ts";

// The popup is drawn once there is something to show, so that nothing flickers when it opens
loadStore().then(() => createApp(App).mount("#app"));
