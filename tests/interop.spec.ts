import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface SelfEchoResult {
    readonly bridgeAvailable: boolean;
    readonly selfEcho: number;
    readonly otherReceived: number;
}

async function openInteropabilityApp(
    page: import("@playwright/test").Page,
    authorizePage: { signIn(): Promise<void> },
): Promise<void> {
    await page.goto(APP_URLS.root);
    await authorizePage.signIn();
    await page
        .getByRole("button", { name: "Open Interopability Test" })
        .click();
    await expect(
        page.getByRole("heading", { name: "Send Message" }).first(),
    ).toBeVisible();
    await expect(page.getByText("Loading widget remote...")).toHaveCount(0);
}

async function selectChannel(
    page: import("@playwright/test").Page,
    label: string,
): Promise<void> {
    await page.getByRole("combobox", { name: "App channel" }).click();
    await page.getByRole("option", { name: new RegExp(`^${label}`) }).click();
}

test.describe("interop messaging", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes();
    });

    test("delivers info, warning, and alert messages to subscribers", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityApp(page, authorizePage);

        const sendWidget = page.locator("app-send-message:visible");
        const receiveWidget = page.locator("app-receive-message:visible");
        const loggerWidget = page.locator("app-message-logger:visible");
        const messages = [
            { type: "Info", text: "Info broadcast" },
            { type: "Warning", text: "Warning broadcast" },
            { type: "Alert", text: "Alert broadcast" },
        ];

        for (const message of messages) {
            await sendWidget
                .getByRole("combobox", { name: "Message type" })
                .click();
            await page
                .getByRole("option", { name: new RegExp(`^${message.type}`) })
                .click();
            await sendWidget
                .getByRole("textbox", { name: "Message", exact: true })
                .fill(message.text);
            await sendWidget
                .getByRole("button", { name: "Send", exact: true })
                .click();

            await expect(receiveWidget.getByText(message.text)).toBeVisible();
            await expect(loggerWidget.getByText(message.text)).toBeVisible();
        }
    });

    test("excludes self-echo while delivering to other widget instances", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(
            page.getByRole("heading", { name: "App directory" }),
        ).toBeVisible();

        const result = await page.evaluate((): SelfEchoResult => {
            const bridge = (globalThis as unknown as Record<string, unknown>)[
                "__showcase"
            ] as
                | {
                      channels: {
                          subscribe(
                              resolveSender: () => {
                                  appId: string;
                                  workspaceId: string;
                                  widgetId: string;
                              },
                              type: string,
                              handler: () => void,
                          ): { unsubscribe(): void };
                          publish(
                              sender: {
                                  appId: string;
                                  workspaceId: string;
                                  widgetId: string;
                              },
                              message: {
                                  type: string;
                                  payload: { text: string };
                              },
                          ): void;
                      };
                  }
                | undefined;
            if (!bridge) {
                return {
                    bridgeAvailable: false,
                    selfEcho: 0,
                    otherReceived: 0,
                };
            }
            const self = {
                appId: "test:interop",
                workspaceId: "test-workspace",
                widgetId: "self",
            };
            const other = {
                appId: "test:interop",
                workspaceId: "test-workspace",
                widgetId: "other",
            };
            let selfEcho = 0;
            let otherReceived = 0;
            const selfSubscription = bridge.channels.subscribe(
                () => self,
                "message.info",
                () => {
                    selfEcho += 1;
                },
            );
            const otherSubscription = bridge.channels.subscribe(
                () => other,
                "message.info",
                () => {
                    otherReceived += 1;
                },
            );
            bridge.channels.publish(self, {
                type: "message.info",
                payload: { text: "self echo test" },
            });
            selfSubscription.unsubscribe();
            otherSubscription.unsubscribe();
            return {
                bridgeAvailable: true,
                selfEcho,
                otherReceived,
            };
        });

        expect(result).toEqual({
            bridgeAvailable: true,
            selfEcho: 0,
            otherReceived: 1,
        });
    });

    test("isolates private channels and shares messages on a colour channel", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityApp(page, authorizePage);

        const interopSend = page.locator("app-send-message:visible");
        await interopSend
            .getByRole("textbox", { name: "Message", exact: true })
            .fill("Private message");
        await interopSend
            .getByRole("button", { name: "Send", exact: true })
            .click();
        await expect(
            page
                .locator("app-receive-message:visible")
                .getByText("Private message"),
        ).toBeVisible();
        await expect(
            page
                .locator("app-message-logger:visible")
                .getByText("Private message"),
        ).toBeVisible();

        await page.getByRole("tab", { name: "Apps", exact: true }).click();
        await page.getByRole("button", { name: "Open Console Lab" }).click();
        await expect(
            page.getByRole("heading", { name: "Showcase Console" }).first(),
        ).toBeVisible();
        await page
            .locator(".ds-nav-list__item")
            .filter({ hasText: "Activity" })
            .first()
            .click();

        const consoleReceive = page.locator("app-receive-message:visible");
        const consoleLogger = page.locator("app-message-logger:visible");
        await expect(
            consoleReceive.getByText(
                "No messages received yet. Send a message on this channel to see it here.",
            ),
        ).toBeVisible();
        await expect(consoleReceive.getByText("Private message")).toHaveCount(
            0,
        );
        await expect(consoleLogger.getByText("Private message")).toHaveCount(0);

        await selectChannel(page, "Green");
        await expect(
            consoleReceive.getByText("Green", { exact: true }),
        ).toBeVisible();

        await page.getByRole("tab", { name: "Interopability Test" }).click();
        await selectChannel(page, "Green");
        await expect(
            page
                .locator("app-send-message:visible")
                .getByText("Green", { exact: true }),
        ).toBeVisible();

        const sharedSend = page.locator("app-send-message:visible");
        await sharedSend
            .getByRole("textbox", { name: "Message", exact: true })
            .fill("Shared message");
        await sharedSend
            .getByRole("button", { name: "Send", exact: true })
            .click();

        await page.getByRole("tab", { name: "Console Lab" }).click();
        await page
            .locator(".ds-nav-list__item")
            .filter({ hasText: "Activity" })
            .first()
            .click();

        await expect(
            page
                .locator("app-receive-message:visible")
                .getByText("Shared message"),
        ).toBeVisible();
        await expect(
            page
                .locator("app-message-logger:visible")
                .getByText("Shared message"),
        ).toBeVisible();
    });
});
