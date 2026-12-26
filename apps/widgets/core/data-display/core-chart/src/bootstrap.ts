import { bootstrapApplication } from "@angular/platform-browser";
import { provideDesignSystem } from "@design-system/ui";
import { RemoteShell } from "./remote/remote-shell";

bootstrapApplication(RemoteShell, {
    providers: [provideDesignSystem({ colorScheme: "light", density: "md" })],
}).catch((err) => console.error(err));
