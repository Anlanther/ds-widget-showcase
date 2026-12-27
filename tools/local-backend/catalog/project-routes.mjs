import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { isWorkflowMaintainer } from "../composition-state.mjs";
import { HttpError, respondJson } from "../http/http.mjs";

export function createProjectRoutes({ requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/projects",
            handler: async ({ req, res }) => {
                const session = await requireSession(req);
                let registry;
                try {
                    registry = loadProjectRegistry();
                } catch (error) {
                    throw new HttpError(
                        500,
                        error instanceof Error
                            ? error.message
                            : "The project registry is invalid.",
                    );
                }
                const projects = Array.from(registry.values())
                    .sort((first, second) =>
                        first.projectId.localeCompare(second.projectId),
                    )
                    .map((record) => ({
                        projectId: record.projectId,
                        domainId: record.domainId,
                        description: record.description ?? "",
                        supportedEnvironments: [...record.supportedEnvironments],
                        workflowMaintainer: isWorkflowMaintainer(
                            session,
                            record,
                        ),
                    }));
                respondJson(req, res, 200, { projects });
            },
        },
    ];
}
