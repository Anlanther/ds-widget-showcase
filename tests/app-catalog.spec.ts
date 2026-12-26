import { test, expect } from "./fixtures/app-fixture";
import { APP_URLS } from "./models/url.model";

test.describe("admin app and workspace catalog", () => {
    test("admin creates, edits, and deletes apps and workspaces", async ({
        page,
        authorizePage,
        shellPage,
    }) => {
        await page.goto(APP_URLS.root);
        await authorizePage.signIn();
        await shellPage.expectAppsDirectory();

        await page.getByTestId("apps-create").click();
        const appDialog = page.getByRole("dialog", { name: "Create app" });
        await expect(appDialog).toBeVisible();
        await appDialog
            .getByTestId("appedit-name")
            .locator("input")
            .fill("Risk Review");
        await appDialog
            .getByTestId("appedit-description")
            .locator("input")
            .fill("Review trading risk");
        await appDialog
            .getByTestId("appedit-tags")
            .locator("input")
            .fill("risk, review");
        await appDialog.getByTestId("appedit-submit").click();
        await expect(page.getByTestId("app-card-risk-review")).toBeVisible();

        await page.reload();
        await shellPage.expectAppsDirectory();
        await expect(page.getByTestId("app-card-risk-review")).toBeVisible();

        await page.getByTestId("app-card-edit-risk-review").click();
        const editDialog = page.getByRole("dialog", { name: "Edit app" });
        await expect(editDialog).toBeVisible();
        await editDialog
            .getByTestId("appedit-name")
            .locator("input")
            .fill("Risk Review Updated");
        await editDialog.getByTestId("appedit-submit").click();
        await expect(page.getByTestId("app-card-risk-review")).toContainText(
            "Risk Review Updated",
        );

        await page.getByTestId("app-card-risk-review").click();
        await expect(page.getByTestId("wsidebar-nav-workspace")).toBeVisible();

        await page.getByTestId("wsidebar-add").click();
        const addWorkspaceDialog = page.getByRole("dialog", {
            name: "Add workspace",
        });
        await expect(addWorkspaceDialog).toBeVisible();
        await addWorkspaceDialog
            .getByTestId("wsedit-name")
            .locator("input")
            .fill("Scenarios");
        await addWorkspaceDialog.getByTestId("wsedit-save").click();
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toBeVisible();

        await page.getByTestId("wsidebar-nav-scenarios").click();
        await page
            .getByTestId("wsidebar-scroll-layout")
            .locator("button")
            .click();
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-pressed", "true");
        await page.getByTestId("wsidebar-edit").click();
        const editWorkspaceDialog = page.getByRole("dialog", {
            name: "Edit workspace",
        });
        await expect(editWorkspaceDialog).toBeVisible();
        await editWorkspaceDialog
            .getByTestId("wsedit-name")
            .locator("input")
            .fill("Scenarios Updated");
        await editWorkspaceDialog.getByTestId("wsedit-save").click();
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toContainText(
            "Scenarios Updated",
        );
        await expect(
            page.getByTestId("wsidebar-scroll-layout").locator("button"),
        ).toHaveAttribute("aria-pressed", "true");
        const savedLayoutMode = await page.evaluate(async () => {
            const appsResponse = await fetch("/api/apps");
            const apps = (await appsResponse.json()) as Array<{
                readonly name: string;
                readonly workspaces: Array<{
                    readonly key: string;
                    readonly layoutMode?: string;
                }>;
            }>;
            return apps
                .find((app) => app.name === "Risk Review Updated")
                ?.workspaces.find((workspace) => workspace.key === "scenarios")
                ?.layoutMode;
        });
        expect(savedLayoutMode).toBe("scroll");

        await page.getByTestId("wsidebar-delete").click();
        await expect(
            page.getByRole("dialog", { name: "Delete workspace" }),
        ).toBeVisible();
        await page.getByTestId("workspace-delete-confirm").click();
        await expect(page.getByTestId("wsidebar-nav-scenarios")).toHaveCount(0);
        await expect(page.getByTestId("wsidebar-nav-workspace")).toBeVisible();

        const lastWorkspaceStatus = await page.evaluate(async () => {
            const appsResponse = await fetch("/api/apps");
            const apps = (await appsResponse.json()) as Array<{
                readonly id: string;
                readonly name: string;
            }>;
            const app = apps.find(
                (candidate) => candidate.name === "Risk Review Updated",
            );
            if (!app) {
                return -1;
            }
            const response = await fetch(
                `/api/apps/${encodeURIComponent(app.id)}/workspaces/workspace`,
                { method: "DELETE" },
            );
            return response.status;
        });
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
        await expect(scrollToggle).toHaveAttribute("aria-pressed", "false");

        const statuses = await page.evaluate(async () => {
            const response = await fetch("/api/apps", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                    name: "Forbidden",
                    description: "",
                    category: "Test",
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
