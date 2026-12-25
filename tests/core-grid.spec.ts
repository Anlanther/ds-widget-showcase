import { expect, test } from "./fixtures/app-fixture";
import { ConsolePage } from "./pages/console-page";
import { APP_URLS } from "./models/url.model";
import { waitForWidgetRemotes } from "./utils/remotes";

interface WidgetStateSnapshotPayload {
    readonly view?: {
        readonly columnVisibility?: {
            readonly hiddenColIds?: readonly string[];
        };
        readonly pagination?: unknown;
    };
    readonly columnDefinitions?: readonly {
        readonly id: string;
        readonly header: string;
    }[];
}

test.describe("core grid workspace", () => {
    test.describe.configure({ timeout: 120000 });

    test.beforeAll(async () => {
        await waitForWidgetRemotes([
            "widgets_core_grid",
            "widgets_showcase_console",
            "widgets_send_message",
            "widgets_receive_message",
            "widgets_message_logger",
        ]);
    });

    test("Orders app opens with the Core Grid widget placed", async ({
        page,
        authorizePage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await page.getByTestId("app-card-orders").click();
        await expect(page.getByTestId("shell-tab-orders")).toBeVisible();
        const coreGrid = page.getByTestId("core-grid-root");
        await expect(coreGrid).toHaveCount(1);
        await expect(coreGrid.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });
    });

    test("persists per-placement state, broadcasts actions, and prunes on removal", async ({
        page,
        authorizePage,
    }) => {
        const consolePage = new ConsolePage(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await consolePage.openConsoleLab();
        await page.getByTestId("wsidebar-nav-activity").click();

        const addCoreGrid = async (): Promise<void> => {
            await page.getByTestId("wsidebar-widgets-toggle").click();
            await page.getByTestId("wmenu-add-core-grid").click();
            await page.getByTestId("wmenu-close").click();
        };
        await addCoreGrid();
        const coreGrids = page.getByTestId("core-grid-root");
        await expect(coreGrids).toHaveCount(1);
        await expect(coreGrids.first().locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });

        await addCoreGrid();
        await expect(coreGrids).toHaveCount(2);
        const firstGrid = coreGrids.nth(0);
        const secondGrid = coreGrids.nth(1);
        await expect(secondGrid.locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });

        await firstGrid
            .getByTestId("core-grid-toggle-visibility")
            .locator("button")
            .click();
        await expect(
            firstGrid.locator(".ag-header-cell-text", {
                hasText: "Instrument",
            }),
        ).toHaveCount(0);
        await firstGrid
            .getByTestId("core-grid-toggle-header")
            .locator("button")
            .click();
        await expect(
            firstGrid.locator(".ag-header-cell-text", { hasText: "Ticker" }),
        ).toBeVisible();
        await expect(
            secondGrid.locator(".ag-header-cell-text", { hasText: "Symbol" }),
        ).toBeVisible();
        await expect(
            secondGrid.locator(".ag-header-cell-text", {
                hasText: "Instrument",
            }),
        ).toBeVisible();

        await expect
            .poll(
                async () => {
                    const states = (await page.evaluate(async () => {
                        const response = await fetch("/api/me/widget-state");
                        return response.json();
                    })) as Record<
                        string,
                        { state?: WidgetStateSnapshotPayload }
                    >;
                    const editable = Object.entries(states).filter(([key]) =>
                        key.endsWith(":orders-editable"),
                    );
                    if (editable.length !== 1) {
                        return null;
                    }
                    const payload = editable[0][1].state;
                    const hidden =
                        payload?.view?.columnVisibility?.hiddenColIds ?? [];
                    return {
                        ticker: payload?.columnDefinitions?.find(
                            (definition) =>
                                definition.id === "instrumentSymbol",
                        )?.header,
                        hidesInstrument: hidden.includes("instrumentName"),
                        hasPagination: payload?.view?.pagination !== undefined,
                    };
                },
                { timeout: 10000 },
            )
            .toEqual({
                ticker: "Ticker",
                hidesInstrument: true,
                hasPagination: false,
            });

        await page.reload();
        await expect(coreGrids).toHaveCount(2);
        await page.getByTestId("wsidebar-nav-activity").click();
        await expect(coreGrids.nth(0).locator(".ag-row").first()).toBeVisible({
            timeout: 15000,
        });
        await expect(
            coreGrids
                .nth(0)
                .getByTestId("core-grid-toggle-header")
                .locator("button"),
        ).toContainText('Use "Symbol" header');
        await expect(
            coreGrids
                .nth(0)
                .locator(".ag-header-cell-text", { hasText: "Ticker" }),
        ).toBeVisible();
        await expect(
            coreGrids.nth(0).locator(".ag-header-cell-text", {
                hasText: "Instrument",
            }),
        ).toHaveCount(0);
        await expect(
            coreGrids
                .nth(1)
                .locator(".ag-header-cell-text", { hasText: "Symbol" }),
        ).toBeVisible();

        const firstGridScroll = coreGrids
            .nth(0)
            .locator(".ag-body-horizontal-scroll-viewport");
        await firstGridScroll.evaluate((element) => {
            element.scrollLeft = element.scrollWidth;
            element.dispatchEvent(new Event("scroll"));
        });
        await coreGrids
            .nth(0)
            .locator("ag-grid-angular .ag-row")
            .first()
            .getByRole("button", { name: "Broadcast" })
            .click();
        await expect(
            page
                .getByTestId("msglog-root")
                .getByText('Grid action "broadcast" on ORD-2026-1001'),
        ).toBeVisible();

        await coreGrids
            .nth(0)
            .getByTestId("wframe-remove")
            .locator("button")
            .click();
        await expect(coreGrids).toHaveCount(1);
        await coreGrids
            .nth(0)
            .getByTestId("wframe-remove")
            .locator("button")
            .click();
        await expect(coreGrids).toHaveCount(0);

        await expect
            .poll(
                async () => {
                    const states = (await page.evaluate(async () => {
                        const response = await fetch("/api/me/widget-state");
                        return response.json();
                    })) as Record<string, unknown>;
                    return Object.keys(states).filter(
                        (key) =>
                            key.endsWith(":orders-editable") ||
                            key.endsWith(":orders-server"),
                    );
                },
                { timeout: 10000 },
            )
            .toEqual([]);
    });
});
