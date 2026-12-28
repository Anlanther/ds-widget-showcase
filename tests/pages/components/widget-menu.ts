import { expect, type Page } from "@playwright/test";

interface DragPoint {
    readonly x: number;
    readonly y: number;
}

interface WidgetDragOptions {
    readonly steps?: number;
    readonly onMove?: () => Promise<void>;
}

export class WidgetMenu {
    constructor(readonly page: Page) {}

    get results() {
        return this.page.getByTestId("wmenu-results");
    }

    async open(): Promise<void> {
        await this.page.getByTestId("wsidebar-widgets-toggle").click();
        await expect(this.page.getByTestId("wmenu-root")).toBeVisible();
    }

    async close(): Promise<void> {
        await this.page.getByTestId("wmenu-close").click();
        await expect(this.page.getByTestId("wmenu-root")).toHaveCount(0);
    }

    async search(text: string): Promise<void> {
        await this.page.getByTestId("wmenu-search").locator("input").fill(text);
    }

    async add(widgetType: string): Promise<void> {
        await this.open();
        await this.page.getByTestId(`wmenu-add-${widgetType}`).click();
        await this.close();
    }

    async dragToPoint(
        widgetType: string,
        target: DragPoint,
        options: WidgetDragOptions = {},
    ): Promise<void> {
        const item = this.page.getByTestId(`wmenu-add-${widgetType}`);
        await expect(item).toBeVisible();
        await item.scrollIntoViewIfNeeded();
        const box = await item.boundingBox();
        if (!box) {
            throw new Error("Unable to measure the widget menu item.");
        }
        await this.page.mouse.move(
            box.x + box.width / 2,
            box.y + box.height / 2,
        );
        await this.page.mouse.down();
        await this.page.mouse.move(target.x, target.y, {
            steps: options.steps ?? 12,
        });
        if (options.onMove) {
            await options.onMove();
        }
        await this.page.mouse.up();
    }
}
