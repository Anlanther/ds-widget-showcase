import { fn } from "storybook/test";

export const appCardOpen = fn().mockName("app-card.open");
export const appCardFavouriteToggle = fn().mockName("app-card.favouriteToggle");
export const appCardEditRequested = fn().mockName("app-card.editRequested");
export const appCardRemoveRequested = fn().mockName("app-card.removeRequested");
export const appCardAccessRequested = fn().mockName("app-card.accessRequested");

export const appsDirectoryOpenApp = fn().mockName("apps-directory.openApp");
export const myAppsOpenDirectory = fn().mockName("my-apps.openDirectory");
export const myAppsOpenApp = fn().mockName("my-apps.openApp");
export const appEditorSaved = fn().mockName("app-editor-dialog.saved");
