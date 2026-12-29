import type { Locator } from "@playwright/test";
import { expect, test } from "../fixtures/app-fixture";
import { APP_URLS } from "../models/url.model";
import { AppDialog } from "../pages/components/app-dialog";
import { fetchApi } from "../utils/backend";

test.describe("admin app and workspace catalog", () => {
    test("admin creates, edits, and deletes apps and workspaces", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        const dialog = new AppDialog(page);
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();

        await dialog.createApp({
            name: "Risk Review",
            description: "Review trading risk",
            tags: "risk, review",
            category: "Risk",
        });
        await expect(page.getByTestId("app-card-risk-review")).toBeVisible();
        const riskCard = page
            .getByTestId("app-card-risk-review")
            .locator(".ds-card");
        await expect(riskCard).toHaveAttribute("data-accent", "");
        await expect
            .poll(() =>
                riskCard.evaluate((element) =>
                    element.style.getPropertyValue("--ds-card-accent"),
                ),
            )
            .toContain("--ds-accent-color-red");

        await page.reload();
        await shellPage.expectAppsDirectory();
        await expect(page.getByTestId("app-card-risk-review")).toBeVisible();

        await dialog.editApp("risk-review", "Risk Review Updated");
        await expect(page.getByTestId("app-card-risk-review")).toContainText(
            "Risk Review Updated",
        );

        await page.getByTestId("app-card-risk-review").click();
        await expect(page.getByTestId("wsidebar-nav-workspace")).toBeVisible();

        await dialog.addWorkspace("Scenarios");
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toBeVisible();

        await page.getByTestId("wsidebar-nav-scenarios").click();
        await page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button")
            .click();
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-checked", "true");
        await dialog.editWorkspace("Scenarios Updated");
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toContainText(
            "Scenarios Updated",
        );
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-checked", "true");
        const apps = await fetchApi<
            readonly {
                readonly id: string;
                readonly name: string;
                readonly category: string;
                readonly workspaces: readonly {
                    readonly key: string;
                    readonly layoutMode?: string;
                }[];
            }[]
        >(page, "/api/apps");
        expect(
            apps.body.find((app) => app.name === "Risk Review Updated")
                ?.category,
        ).toBe("Risk");
        expect(
            apps.body
                .find((app) => app.name === "Risk Review Updated")
                ?.workspaces.find((workspace) => workspace.key === "scenarios")
                ?.layoutMode,
        ).toBe("scroll");

        await page.getByTestId("wsidebar-delete").click();
        await expect(
            page.getByRole("dialog", { name: "Delete workspace" }),
        ).toBeVisible();
        await page.getByTestId("workspace-delete-confirm").click();
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toHaveCount(0);
        await expect(page.getByTestId("wsidebar-nav-workspace")).toBeVisible();

        const app = apps.body.find(
            (candidate) => candidate.name === "Risk Review Updated",
        );
        const lastWorkspaceStatus = await page.evaluate(
            async (appId) => {
                const response = await fetch(
                    `/api/apps/${encodeURIComponent(appId)}/workspaces/workspace`,
                    { method: "DELETE" },
                );
                return response.status;
            },
            app ? app.id : "",
        );
        expect(lastWorkspaceStatus).toBe(409);

        await page.goto(APP_URLS.apps);
        await expect(page.getByTestId("app-card-risk-review")).toBeVisible();
        await page.getByTestId("app-card-remove-risk-review").click();
        await expect(
            page.getByRole("dialog", { name: "Delete app" }),
        ).toBeVisible();
        await page.getByTestId("apps-delete-confirm").click();
        await expect(page.getByTestId("app-card-risk-review")).toHaveCount(0);
        await expect(page.getByTestId("shell-tab-risk-review")).toHaveCount(0);
    });

    test("app cards share height and its chips stay within the card bounds", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        await page.evaluate(() => document.fonts.ready.then(() => undefined));

        const heights = await page
            .getByTestId("apps-grid")
            .locator(".ds-card")
            .evaluateAll((elements) =>
                elements.map((element) =>
                    Math.round(element.getBoundingClientRect().height),
                ),
            );
        expect(heights.length).toBeGreaterThan(0);
        expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(
            1,
        );

        const tagsRow = page
            .getByTestId("apps-grid")
            .getByTestId("app-card-tags")
            .first();
        const chipStyles = await tagsRow.evaluate((element) => {
            const style = getComputedStyle(element);
            return {
                overflowX: style.overflowX,
                flexWrap: style.flexWrap,
            };
        });
        expect(chipStyles).toEqual({ overflowX: "hidden", flexWrap: "nowrap" });

        const tagLabels = (
            await tagsRow.locator("ds-badge").allTextContents()
        ).map((label) => label.trim());
        expect(tagLabels.length).toBeGreaterThan(0);

        await tagsRow.hover();
        await expect(page.getByRole("tooltip")).toContainText(
            tagLabels.join(", "),
        );

        await shellPage.openMyApps();
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const suggestedHeights = await page
            .getByTestId("my-apps-suggested")
            .locator(".ds-card")
            .evaluateAll((elements) =>
                elements.map((element) =>
                    Math.round(element.getBoundingClientRect().height),
                ),
            );
        expect(suggestedHeights.length).toBeGreaterThan(0);
        expect(
            Math.max(...suggestedHeights) - Math.min(...suggestedHeights),
        ).toBeLessThanOrEqual(1);
    });

    test("switches apps views by route and keeps directory filters", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();
        const search = page.getByTestId("apps-search").locator("input");
        await search.fill("interopability");
        await expect(
            page.getByTestId("apps-grid").locator(".ds-card"),
        ).toHaveCount(1);

        await page.getByTestId("apps-view-my-apps").click();
        await expect(page).toHaveURL(/\/apps\/my-apps$/);
        await expect(page.getByTestId("apps-view-my-apps")).toHaveAttribute(
            "aria-selected",
            "true",
        );
        await expect(page.getByTestId("my-apps-heading")).toBeVisible();
        await expect(page.getByTestId("apps-heading")).toBeHidden();

        await page.getByTestId("apps-view-directory").click();
        await expect(page).toHaveURL(/\/apps$/);
        await expect(search).toHaveValue("interopability");
        await expect(
            page.getByTestId("apps-grid").locator(".ds-card"),
        ).toHaveCount(1);

        await page.goto(APP_URLS.myApps);
        await expect(page).toHaveURL(/\/apps\/my-apps$/);
        await expect(page.getByTestId("my-apps-heading")).toBeVisible();
    });

    test("app name and description lengths are validated in the editor", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();

        const setInputValue = async (
            locator: Locator,
            value: string,
        ): Promise<void> => {
            await locator.evaluate((element, nextValue) => {
                const input = element as HTMLInputElement;
                input.value = nextValue;
                input.dispatchEvent(new Event("input", { bubbles: true }));
            }, value);
        };

        await page.getByTestId("apps-create").click();
        const createDialog = page.getByRole("dialog", { name: "Create app" });
        const createName = createDialog
            .getByTestId("appedit-name")
            .locator("input");
        const createDescription = createDialog
            .getByTestId("appedit-description")
            .locator("input");
        await expect(createName).toHaveAttribute("maxlength", "40");
        await expect(createDescription).toHaveAttribute("maxlength", "80");
        await setInputValue(createName, "a".repeat(41));
        await setInputValue(createDescription, "b".repeat(81));
        await createDialog.getByTestId("appedit-submit").click();

        await expect(createDialog).toBeVisible();
        await expect(createDialog).toContainText(
            "Name must be 40 characters or fewer",
        );
        await expect(createDialog).toContainText(
            "Description must be 80 characters or fewer",
        );
        await createDialog.getByTestId("appedit-cancel").click();

        await page.getByTestId("app-card-edit-interopability-test").click();
        const editDialog = page.getByRole("dialog", { name: "Edit app" });
        await setInputValue(
            editDialog.getByTestId("appedit-name").locator("input"),
            "a".repeat(41),
        );
        await setInputValue(
            editDialog.getByTestId("appedit-description").locator("input"),
            "b".repeat(81),
        );
        await editDialog.getByTestId("appedit-submit").click();

        await expect(editDialog).toBeVisible();
        await expect(editDialog).toContainText(
            "Name must be 40 characters or fewer",
        );
        await expect(editDialog).toContainText(
            "Description must be 80 characters or fewer",
        );
        await editDialog.getByTestId("appedit-cancel").click();
    });

    test("app categories are controlled and validated by the catalog", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();

        await page.getByTestId("apps-create").click();
        const dialog = page.getByRole("dialog", { name: "Create app" });
        await expect(dialog).toBeVisible();
        await dialog
            .getByTestId("appedit-category")
            .getByRole("combobox")
            .click();
        await expect(page.getByRole("option")).toHaveCount(16);
        await expect(
            page.getByRole("option", { name: "Data Governance", exact: true }),
        ).toBeVisible();
        await expect(
            page.getByRole("option", { name: "Personal", exact: true }),
        ).toHaveCount(0);
        await page.keyboard.press("Escape");
        await dialog.getByTestId("appedit-cancel").click();

        const result = await page.evaluate(async () => {
            const post = (category: string) =>
                fetch("/api/apps", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        name: "Category Check",
                        description: "",
                        category,
                        tags: [],
                        icon: "grid",
                        iconTone: "primary",
                    }),
                });
            const invalid = await post("Personal");
            const invalidBody = (await invalid.json()) as { error?: string };
            const normalized = await post(" risk ");
            const normalizedBody = (await normalized.json()) as {
                id?: string;
                category?: string;
            };
            const registryResponse = await fetch("/api/app-categories");
            const registry = (await registryResponse.json()) as {
                defaultCategory?: string;
                categories?: readonly unknown[];
            };
            if (normalized.ok && normalizedBody.id) {
                await fetch(
                    `/api/apps/${encodeURIComponent(normalizedBody.id)}`,
                    { method: "DELETE" },
                );
            }
            return {
                invalidStatus: invalid.status,
                invalidError: invalidBody.error,
                normalizedStatus: normalized.status,
                normalizedCategory: normalizedBody.category,
                registryStatus: registryResponse.status,
                defaultCategory: registry.defaultCategory,
                categoryCount: registry.categories?.length,
            };
        });
        expect(result).toEqual({
            invalidStatus: 400,
            invalidError: "App category is invalid.",
            normalizedStatus: 201,
            normalizedCategory: "Risk",
            registryStatus: 200,
            defaultCategory: "General",
            categoryCount: 16,
        });
    });

    test("non-admin users cannot manage apps or workspaces", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signInAs("analyst");
        await shellPage.expectAppsDirectory();

        await expect(page.getByTestId("apps-create")).toHaveCount(0);
        await expect(
            page.getByTestId("app-card-edit-interopability-test"),
        ).toHaveCount(0);
        await expect(
            page.getByTestId("app-card-remove-interopability-test"),
        ).toHaveCount(0);

        await page.getByTestId("app-card-interopability-test").click();
        await expect(page.getByTestId("wsidebar-root").first()).toBeVisible();
        await expect(page.getByTestId("wsidebar-add")).toHaveCount(0);
        await expect(page.getByTestId("wsidebar-edit")).toHaveCount(0);
        await expect(page.getByTestId("wsidebar-delete")).toHaveCount(0);
        const scrollToggle = page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button");
        await expect(scrollToggle).toBeVisible();
        await expect(scrollToggle).toBeDisabled();
        await expect(scrollToggle).toHaveAttribute("aria-checked", "false");

        const statuses = await page.evaluate(async () => {
            const response = await fetch("/api/apps", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    name: "Forbidden",
                    description: "",
                    category: "General",
                    tags: [],
                    icon: "grid",
                    iconTone: "primary",
                }),
            });
            const appsResponse = await fetch("/api/apps");
            const apps = (await appsResponse.json()) as Array<{
                readonly id: string;
                readonly workspaces: Array<{
                    readonly key: string;
                    readonly label: string;
                    readonly icon: string;
                    readonly description: string;
                    readonly layoutMode: string;
                }>;
            }>;
            const app = apps.find(
                (candidate) => candidate.id === "builtin:interopability-test",
            );
            const workspace = app?.workspaces.find(
                (candidate) => candidate.key === "workspace",
            );
            const updateResponse = await fetch(
                `/api/apps/${encodeURIComponent(app?.id ?? "")}/workspaces/workspace`,
                {
                    method: "PUT",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        label: workspace?.label ?? "Interopability Test",
                        icon: workspace?.icon ?? "layers",
                        description: workspace?.description ?? "",
                        layoutMode: "scroll",
                    }),
                },
            );
            return {
                createApp: response.status,
                updateWorkspace: updateResponse.status,
            };
        });
        expect(statuses).toEqual({ createApp: 403, updateWorkspace: 403 });
    });
});
