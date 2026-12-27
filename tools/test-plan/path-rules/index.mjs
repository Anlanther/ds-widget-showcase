import { compositionRule } from "./composition-rule.mjs";
import { directSpecRule } from "./direct-spec-rule.mjs";
import { docsRule } from "./docs-rule.mjs";
import { fallbackRule } from "./fallback-rule.mjs";
import { globalConfigRule } from "./global-config-rule.mjs";
import { hostSharedRule } from "./host-shared-rule.mjs";
import { libraryRule } from "./library-rule.mjs";
import { lifecycleRule } from "./lifecycle-rule.mjs";
import { releaseRule } from "./release-rule.mjs";
import { shellRule } from "./shell-rule.mjs";
import { testInfrastructureRule } from "./test-infrastructure-rule.mjs";
import { toolingRule } from "./tooling-rule.mjs";
import { widgetRule } from "./widget-rule.mjs";

export const PATH_RULES = [
    docsRule,
    testInfrastructureRule,
    globalConfigRule,
    directSpecRule,
    toolingRule,
    shellRule,
    hostSharedRule,
    releaseRule,
    compositionRule,
    lifecycleRule,
    widgetRule,
    libraryRule,
    fallbackRule,
];
