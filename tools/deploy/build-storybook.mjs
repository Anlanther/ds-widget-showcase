import { runStorybookBuild } from "./build/storybook-build.mjs";

const status = runStorybookBuild();
if (status !== 0) {
    process.exit(status);
}
