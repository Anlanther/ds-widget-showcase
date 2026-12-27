const MOCK_APP_ACCESS_RULES = {
    "seed:team": {
        lockedFor: ["showcase-viewers"],
        reason: "Team workspaces require the showcase-members group.",
    },
    "builtin:portfolio-desk": {
        hiddenFor: ["showcase-viewers"],
        reason: "Portfolio Desk is restricted to portfolio roles.",
    },
};

const MOCK_WORKSPACE_ACCESS_RULES = {
    foundations: {
        hiddenFor: ["showcase-viewers"],
        lockedFor: ["showcase-members"],
        reason: "Foundations is restricted to the design-system group.",
    },
    roles: {
        hiddenFor: ["showcase-members", "showcase-viewers"],
        reason: "Roles is hidden for your groups.",
    },
    analytics: {
        lockedFor: ["showcase-viewers"],
        reason: "Analytics requires the analytics group.",
    },
    "app:builtin:research-workspace:research": {
        lockedFor: ["showcase-viewers"],
        reason: "Research workspace is read-only for viewers.",
    },
};

const MOCK_WIDGET_ACCESS_RULES = {
    studio: {
        "send-message": {
            lockedFor: ["showcase-members", "showcase-viewers"],
            reason: "Send message is locked for your groups.",
        },
        "message-logger": {
            hiddenFor: ["showcase-members", "showcase-viewers"],
            reason: "Message logger is hidden for your groups.",
        },
    },
    analytics: {
        "receive-message": {
            lockedFor: ["showcase-members", "showcase-viewers"],
            reason: "Receive message requires the design-system group.",
        },
    },
    atlas: {
        "receive-message": {
            lockedFor: ["showcase-viewers"],
            reason: "Receive message is locked for viewers.",
        },
    },
    "app:builtin:research-workspace:research": {
        "credit-ratings": {
            hiddenFor: ["showcase-viewers"],
            reason: "Credit ratings require research access.",
        },
        "portfolio-exposure": {
            hiddenFor: ["showcase-viewers"],
            reason: "Portfolio exposure requires portfolio access.",
        },
    },
};

function evaluateRule(rule, groups) {
    if (!rule) {
        return { level: "visible" };
    }
    if (rule.hiddenFor?.some((group) => groups.includes(group))) {
        return { level: "hidden", reason: rule.reason };
    }
    if (rule.lockedFor?.some((group) => groups.includes(group))) {
        return { level: "locked", reason: rule.reason };
    }
    return { level: "visible" };
}

function restrictedDecisions(rules, groups) {
    const decisions = {};
    for (const [id, rule] of Object.entries(rules)) {
        const decision = evaluateRule(rule, groups);
        if (decision.level !== "visible") {
            decisions[id] = decision;
        }
    }
    return decisions;
}

export function buildEffectiveAccess(groups) {
    const widgets = {};
    for (const [workspaceId, rules] of Object.entries(
        MOCK_WIDGET_ACCESS_RULES,
    )) {
        const decisions = restrictedDecisions(rules, groups);
        if (Object.keys(decisions).length > 0) {
            widgets[workspaceId] = decisions;
        }
    }
    return {
        apps: restrictedDecisions(MOCK_APP_ACCESS_RULES, groups),
        workspaces: restrictedDecisions(MOCK_WORKSPACE_ACCESS_RULES, groups),
        widgets,
    };
}
