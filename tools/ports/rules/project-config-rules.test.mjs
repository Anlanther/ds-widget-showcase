import assert from "node:assert/strict";
import test from "node:test";
import {
    validateDesignSystemProject,
    validateShowcaseProject,
} from "./project-config-rules.mjs";

const ports = {
    showcase: 4200,
    localWidgetHost: 4300,
    localBackend: 4400,
    storybook: 4500,
};

const validShowcaseProject = {
    targets: {
        "serve-static": { options: { port: 4200 } },
        local: {
            options: {
                env: {
                    SHOWCASE_LOCAL_WIDGET_SERVER: "http://localhost:4300",
                    SHOWCASE_LOCAL_BACKEND: "http://localhost:4400",
                },
            },
        },
    },
};

test("accepts matching showcase and design system project ports", () => {
    assert.deepEqual(validateShowcaseProject(validShowcaseProject, ports), []);
    assert.deepEqual(
        validateDesignSystemProject(
            { targets: { storybook: { options: { port: 4500 } } } },
            ports,
        ),
        [],
    );
});

test("reports showcase project port mismatches in target order", () => {
    assert.deepEqual(validateShowcaseProject({ targets: {} }, ports), [
        "apps/showcase/project.json serve-static port undefined must match the showcase port 4200.",
        "apps/showcase/project.json SHOWCASE_LOCAL_WIDGET_SERVER port NaN must match the local widget host port 4300.",
        "apps/showcase/project.json SHOWCASE_LOCAL_BACKEND port NaN must match the local backend port 4400.",
    ]);
    assert.deepEqual(
        validateShowcaseProject(
            {
                targets: {
                    "serve-static": { options: { port: 4201 } },
                    local: {
                        options: {
                            env: {
                                SHOWCASE_LOCAL_WIDGET_SERVER:
                                    "http://localhost:4301",
                                SHOWCASE_LOCAL_BACKEND: "http://localhost:4401",
                            },
                        },
                    },
                },
            },
            ports,
        ),
        [
            "apps/showcase/project.json serve-static port 4201 must match the showcase port 4200.",
            "apps/showcase/project.json SHOWCASE_LOCAL_WIDGET_SERVER port 4301 must match the local widget host port 4300.",
            "apps/showcase/project.json SHOWCASE_LOCAL_BACKEND port 4401 must match the local backend port 4400.",
        ],
    );
});

test("reports design system storybook port mismatches", () => {
    assert.deepEqual(
        validateDesignSystemProject(
            { targets: { storybook: { options: { port: 4501 } } } },
            ports,
        ),
        [
            "libs/design-system/ui/project.json storybook port 4501 must match the storybook port 4500.",
        ],
    );
    assert.deepEqual(validateDesignSystemProject({ targets: {} }, ports), [
        "libs/design-system/ui/project.json storybook port undefined must match the storybook port 4500.",
    ]);
});
