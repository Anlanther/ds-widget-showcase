import { writeFile } from "node:fs/promises";
import path from "node:path";
import {
    buildDevelopmentManifest,
    discoverWidgets,
    workspaceRoot,
} from "./discovery/widget-discovery.mjs";

const manifestPath = path.join(
    workspaceRoot,
    "apps/showcase/public/module-federation.manifest.json",
);

const widgets = discoverWidgets();
const manifest = buildDevelopmentManifest(widgets);

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 4)}\n`, "utf8");

console.log(
    `[local-widget-host] Wrote development manifest for ${widgets.length} widget remote${widgets.length === 1 ? "" : "s"}.`,
);
