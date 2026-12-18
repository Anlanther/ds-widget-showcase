import { registerRemotes } from "@module-federation/enhanced/runtime";

fetch("/module-federation.manifest.json")
    .then((response) => response.json())
    .then((remotes: Record<string, string>) => {
        registerRemotes(
            Object.entries(remotes).map(([name, entry]) => ({
                name,
                entry,
                type: "module" as const,
            })),
        );
    })
    .then(() => import("./bootstrap"))
    .catch((error) => console.error(error));
