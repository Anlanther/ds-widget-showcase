import { request } from "@playwright/test";
import { DateService } from "../../libs/date-service/src/index";

const GATEWAY_URL = "http://localhost:4300";
const WIDGET_CONTAINERS = [
    "widgets_receive_message",
    "widgets_send_message",
    "widgets_message_logger",
    "widgets_showcase_console",
    "widgets_core_grid",
    "widgets_core_chart",
    "widgets_security_search",
    "widgets_credit_ratings",
    "widgets_portfolio_exposure",
] as const;

export async function waitForWidgetRemotes(
    containers: readonly string[] = WIDGET_CONTAINERS,
    timeoutMs = 90000,
): Promise<void> {
    const context = await request.newContext();
    const deadline = DateService.nowMillis() + timeoutMs;

    try {
        while (DateService.nowMillis() < deadline) {
            try {
                const manifestResponse = await context.get(
                    `${GATEWAY_URL}/module-federation.manifest.json`,
                );
                if (manifestResponse.ok()) {
                    const manifest = (await manifestResponse.json()) as Record<
                        string,
                        string
                    >;
                    const ready = containers.every(
                        (container) => typeof manifest[container] === "string",
                    );
                    if (ready) {
                        const entries = await Promise.all(
                            containers.map((container) =>
                                context.get(
                                    `${GATEWAY_URL}/widgets/${container}/remoteEntry.js`,
                                ),
                            ),
                        );
                        if (entries.every((entry) => entry.ok())) {
                            return;
                        }
                    }
                }
            } catch {
                // Retry until the gateway and widget dev servers are ready.
            }
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
        throw new Error("Widget remotes did not become available in time.");
    } finally {
        await context.dispose();
    }
}
