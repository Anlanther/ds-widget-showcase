import { parseArguments, startStaticServer } from "./static/static-server.mjs";

startStaticServer(parseArguments(process.argv.slice(2)));
