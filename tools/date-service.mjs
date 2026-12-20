import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let DateService;

try {
    ({ DateService } = require("../dist/libs/date-service-node/index.js"));
} catch (error) {
    throw new Error(
        "date-service Node build is missing. Run `npx nx run date-service:node-build` before running this tool.",
        { cause: error },
    );
}

export { DateService };
