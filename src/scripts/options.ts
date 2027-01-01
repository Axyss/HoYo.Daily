import { Theme } from "./store.ts";
import { NotificationState } from "./utils.ts";

type Option = {
  icon: string;
  title: string;
  shortTitle: string;
  description?: string;
} & (
  | { setting: "notificationState"; value: NotificationState }
  | { setting: "theme"; value: Theme | undefined }
);

export const options: Option[] = [
  {
    setting: "notificationState",
    value: NotificationState.ENABLED,
    icon: "icon-[lucide--bell-ring]",
    title: "All notifications",
    shortTitle: "All",
    description: "Claims and errors",
  },
  {
    setting: "notificationState",
    value: NotificationState.MINIMAL,
    icon: "icon-[lucide--bell]",
    title: "Errors only",
    shortTitle: "Errors only",
    description: "Only when a claim fails",
  },
  {
    setting: "notificationState",
    value: NotificationState.DISABLED,
    icon: "icon-[lucide--bell-off]",
    title: "No notifications",
    shortTitle: "Off",
    description: "Errors still show here",
  },
  {
    setting: "theme",
    value: undefined,
    icon: "icon-[lucide--monitor]",
    title: "System theme",
    shortTitle: "System",
    description: "Follows your browser",
  },
  {
    setting: "theme",
    value: Theme.LIGHT,
    icon: "icon-[lucide--sun]",
    title: "Light theme",
    shortTitle: "Light",
  },
  {
    setting: "theme",
    value: Theme.DARK,
    icon: "icon-[lucide--moon]",
    title: "Dark theme",
    shortTitle: "Dark",
  },
];
