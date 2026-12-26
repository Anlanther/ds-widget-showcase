import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import type { SelfEchoResult } from "../models/interop.model";
import { waitForWidgetRemotes } from "../utils/remotes";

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
        workspacePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);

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

    test("isolates private channels and shares messages on a colour channel", async ({
        page,
        authorizePage,
        workspacePage,
    }) => {
        await workspacePage.openInteropabilityWorkspace(authorizePage);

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
        await expect(consoleLogger.getByText("Private message")).toHaveCount(0);

        await workspacePage.selectChannel("Green");
        await expect(
            consoleReceive.getByText("Green", { exact: true }),
        ).toBeVisible();

        await page.getByTestId("shell-tab-interopability-test").click();
        await workspacePage.selectChannel("Green");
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
