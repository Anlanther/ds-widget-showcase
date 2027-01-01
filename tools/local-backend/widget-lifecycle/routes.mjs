import { DateService } from "../../date-service.mjs";
import { loadDomainGroupRegistry } from "../../projects/domain-groups.mjs";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { loadWidgetLifecycleRegistry } from "../../projects/widgets/widget-lifecycle.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";
import { HttpError, readJsonBody, respondJson } from "../http/http.mjs";
import { buildWidgetLifecycleReport } from "./report.mjs";
import { recordWidgetUsage } from "./usage-state.mjs";

const ENVIRONMENT_PATTERN = /^[a-z][a-z0-9-]*$/;

function requestEnvironment(req) {
    const { searchParams } = new URL(req.url ?? "/", "http://localhost");
    const environment = searchParams.get("environment") ?? "development";
    if (!ENVIRONMENT_PATTERN.test(environment)) {
        throw new HttpError(400, "Usage environment is invalid.");
    }
    return environment;
}

function lifecycleContext() {
    try {
        const inventory = loadWorkspaceInventory();
        if (inventory.errors.length > 0) {
            throw new Error(inventory.errors.join("\n- "));
        }
        return {
            inventory,
            lifecycleRegistry: loadWidgetLifecycleRegistry(),
            projectRegistry: loadProjectRegistry(),
            domainGroups: loadDomainGroupRegistry(),
        };
    } catch (error) {
        throw new HttpError(
            500,
            error instanceof Error
                ? error.message
                : "Widget lifecycle configuration is invalid.",
        );
    }
}

export function createWidgetLifecycleRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/widget-lifecycle",
            handler: async ({ req, res, state }) => {
                await requireSession(req);
                const environment = requestEnvironment(req);
                const context = lifecycleContext();
                respondJson(
                    req,
                    res,
                    200,
                    buildWidgetLifecycleReport({
                        state,
                        environment,
                        generatedAt: DateService.nowISO(),
                        ...context,
                    }),
                );
            },
        },
        {
            method: "POST",
            path: "/api/widget-usage",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "Widget usage payload must be an object.",
                    );
                }
                const environment = isNonEmptyString(body["environment"])
                    ? body["environment"]
                    : "development";
                if (!ENVIRONMENT_PATTERN.test(environment)) {
                    throw new HttpError(400, "Usage environment is invalid.");
                }
                const context = lifecycleContext();
                const knownWidgetTypes = new Set(
                    context.inventory.widgets.map(
                        (widget) => widget.metadata.type,
                    ),
                );
                const result = recordWidgetUsage({
                    state,
                    environment,
                    widgetType: body["widgetType"],
                    event: body["event"],
                    userId: session.user?.id,
                    nowIso: DateService.nowISO(),
                    knownWidgetTypes,
                });
                if (!result.ok) {
                    throw new HttpError(result.status, result.error);
                }
                await store.save();
                respondJson(req, res, 202, result.usage);
            },
        },
    ];
}
