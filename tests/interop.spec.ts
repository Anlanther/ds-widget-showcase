import { expect, test } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface SelfEchoResult {
    readonly bridgeAvailable: boolean;
    readonly selfEcho: number;
    readonly otherReceived: number;
}

interface WorkspaceRoutingResult {
    readonly bridgeAvailable: boolean;
    readonly sameWorkspace: number;
    readonly otherWorkspace: number;
    readonly privateKeys: readonly string[];
    readonly sharedKey: string;
}

async function openInteropabilityApp(
    page: import("@playwright/test").Page,
    authorizePage: { signIn(): Promise<void> },
): Promise<void> {
    await page.goto(APP_URLS.root);
    await authorizePage.signIn();
    await page.getByTestId("app-card-interopability-test").click();
    await expect(
        page
            .locator('[data-test="sendmsg-root"]:visible')
            .getByRole("heading", { name: "Send Message" })
            .first(),
    ).toBeVisible();
    await expect(page.getByTestId("widget-loading")).toHaveCount(0);
}

async function selectChannel(
    page: import("@playwright/test").Page,
    label: string,
): Promise<void> {
    const combobox = page
        .locator('[data-test="shell-workspace-panel"]:not([hidden])')
        .getByTestId("channel-select")
        .getByRole("combobox");
    await expect(combobox).toBeVisible();
    await combobox.click();
    await page.getByRole("option", { name: new RegExp(`^${label}`) }).click();
}

test.describe("interop messaging", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_send_message",
            "widgets_receive_message",
            "widgets_message_logger",
        ]);
    });

    test("delivers info, warning, and alert messages to subscribers", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityApp(page, authorizePage);

        const sendWidget = page.locator('[data-test="sendmsg-root"]:visible');
        const receiveWidget = page.locator(
            '[data-test="recvmsg-root"]:visible',
        );
        const loggerWidget = page.locator('[data-test="msglog-root"]:visible');
        const messages = [
            { type: "Info", text: "Info broadcast" },
            { type: "Warning", text: "Warning broadcast" },
            { type: "Alert", text: "Alert broadcast" },
        ];

        for (const message of messages) {
            await sendWidget
                .getByTestId("sendmsg-type")
                .getByRole("combobox")
                .click();
            await page
                .getByRole("option", { name: new RegExp(`^${message.type}`) })
                .click();
            await sendWidget
                .getByTestId("sendmsg-text")
                .locator("input")
                .fill(message.text);
            await sendWidget
                .getByTestId("sendmsg-send")
                .locator("button")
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
        await expect(page.getByTestId("apps-heading")).toBeVisible();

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

    test("isolates private channels per workspace and shares colour channels app-wide", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await expect(page.getByTestId("apps-heading")).toBeVisible();

        const result = await page.evaluate((): WorkspaceRoutingResult => {
            const bridge = (globalThis as unknown as Record<string, unknown>)[
                "__showcase"
            ] as
                | {
                      channels: {
                          channelKeyForApp(
                              appId: string,
                              workspaceId?: string,
                          ): string;
                          setAppChannel(
                              appId: string,
                              selection: { kind: "shared"; color: string },
                          ): void;
                          resetAppChannels(): void;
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
                    sameWorkspace: 0,
                    otherWorkspace: 0,
                    privateKeys: [],
                    sharedKey: "",
                };
            }
            const appId = "test:workspace-routing";
            const sender = {
                appId,
                workspaceId: "app:test:workspace-routing:one",
                widgetId: "publisher",
            };
            const sameWorkspacePeer = {
                appId,
                workspaceId: "app:test:workspace-routing:one",
                widgetId: "peer",
            };
            const otherWorkspacePeer = {
                appId,
                workspaceId: "app:test:workspace-routing:two",
                widgetId: "other",
            };
            let sameWorkspace = 0;
            let otherWorkspace = 0;
            const first = bridge.channels.subscribe(
                () => sameWorkspacePeer,
                "message.info",
                () => {
                    sameWorkspace += 1;
                },
            );
            const second = bridge.channels.subscribe(
                () => otherWorkspacePeer,
                "message.info",
                () => {
                    otherWorkspace += 1;
                },
            );
            const privateKeys = [
                bridge.channels.channelKeyForApp(appId, sender.workspaceId),
                bridge.channels.channelKeyForApp(
                    appId,
                    otherWorkspacePeer.workspaceId,
                ),
            ];
            bridge.channels.publish(sender, {
                type: "message.info",
                payload: { text: "Workspace private" },
            });
            bridge.channels.setAppChannel(appId, {
                kind: "shared",
                color: "blue",
            });
            bridge.channels.publish(sender, {
                type: "message.info",
                payload: { text: "Workspace shared" },
            });
            const sharedKey = bridge.channels.channelKeyForApp(
                appId,
                sender.workspaceId,
            );
            first.unsubscribe();
            second.unsubscribe();
            bridge.channels.resetAppChannels();
            return {
                bridgeAvailable: true,
                sameWorkspace,
                otherWorkspace,
                privateKeys,
                sharedKey,
            };
        });

        expect(result.bridgeAvailable).toBe(true);
        expect(result.sameWorkspace).toBe(2);
        expect(result.otherWorkspace).toBe(1);
        expect(result.privateKeys[0]).not.toBe(result.privateKeys[1]);
        expect(result.privateKeys[0]).toContain(
            "app:test:workspace-routing:one",
        );
        expect(result.sharedKey).toBe("shared:blue");
    });

    test("isolates private channels and shares messages on a colour channel", async ({
        page,
        authorizePage,
    }) => {
        await openInteropabilityApp(page, authorizePage);

        const interopSend = page.locator('[data-test="sendmsg-root"]:visible');
        await interopSend
            .getByTestId("sendmsg-text")
            .locator("input")
            .fill("Private message");
        await interopSend.getByTestId("sendmsg-send").locator("button").click();
        await expect(
            page
                .locator('[data-test="recvmsg-root"]:visible')
                .getByText("Private message"),
        ).toBeVisible();
        await expect(
            page
                .locator('[data-test="msglog-root"]:visible')
                .getByText("Private message"),
        ).toBeVisible();

        await page.getByTestId("shell-tab-apps").click();
        await page.getByTestId("app-card-console-lab").click();
        await expect(
            page
                .getByTestId("sconsole-root")
                .getByRole("heading", { name: "Showcase Console" })
                .first(),
        ).toBeVisible();
        await page.getByTestId("wsidebar-nav-activity").click();

        const consoleReceive = page.locator(
            '[data-test="recvmsg-root"]:visible',
        );
        const consoleLogger = page.locator('[data-test="msglog-root"]:visible');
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

        await page.getByTestId("shell-tab-interopability-test").click();
        await selectChannel(page, "Green");
        await expect(
            page
                .locator('[data-test="sendmsg-root"]:visible')
                .getByText("Green", { exact: true }),
        ).toBeVisible();

        const sharedSend = page.locator('[data-test="sendmsg-root"]:visible');
        await sharedSend
            .getByTestId("sendmsg-text")
            .locator("input")
            .fill("Shared message");
        await sharedSend.getByTestId("sendmsg-send").locator("button").click();

        await page.getByTestId("shell-tab-console-lab").click();
        await page.getByTestId("wsidebar-nav-activity").click();

        await expect(
            page
                .locator('[data-test="recvmsg-root"]:visible')
                .getByText("Shared message"),
        ).toBeVisible();
        await expect(
            page
                .locator('[data-test="msglog-root"]:visible')
                .getByText("Shared message"),
        ).toBeVisible();
    });
});
