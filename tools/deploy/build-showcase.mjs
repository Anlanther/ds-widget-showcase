import { runShowcaseBuild } from "./build/showcase-build.mjs";

const status = await runShowcaseBuild();
if (status !== 0) {
    process.exit(status);
}
