import {
    DsChipOption,
    DsRadioOption,
    DsSelectOption,
} from "@design-system/forms";
import { NotificationPreferences } from "../models/notification-preferences.model";

export const CONTROLS_DEFAULTS: NotificationPreferences = {
    priority: "normal",
    channel: "in-app",
    threshold: 65,
    digest: true,
    topics: ["design", "engineering"],
};

export const PRIORITY_OPTIONS: readonly DsRadioOption[] = [
    {
        value: "low",
        label: "Low",
        description: "Batch updates into the daily summary",
    },
    {
        value: "normal",
        label: "Normal",
        description: "Notify on relevant updates",
    },
    {
        value: "high",
        label: "High",
        description: "Interrupt for every change",
    },
];

export const CHANNEL_OPTIONS: readonly DsSelectOption[] = [
    { value: "email", label: "Email", icon: "mail" },
    { value: "in-app", label: "In-app", icon: "bell" },
    { value: "digest", label: "Digest", icon: "inbox" },
];

export const TOPIC_OPTIONS: readonly DsChipOption[] = [
    { value: "design", label: "Design", icon: "palette" },
    { value: "engineering", label: "Engineering", icon: "code" },
    { value: "product", label: "Product", icon: "target" },
    { value: "research", label: "Research", icon: "search" },
];
