import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

const VERSIONED_MESSAGE_PATTERN = /\.v\d+$/;

export function validateCompositionLinks(
    workspace,
    workspaceIndex,
    workspaceWidgetTypes,
    context,
) {
    const errors = [];
    const prefix = `workspaces[${workspaceIndex}]`;
    const requiredLinks = workspace["requiredLinks"];
    if (!Array.isArray(requiredLinks)) {
        errors.push(`${prefix}.requiredLinks must be an array.`);
        return errors;
    }
    requiredLinks.forEach((link, linkIndex) => {
        const linkPrefix = `${prefix}.requiredLinks[${linkIndex}]`;
        if (!isRecord(link)) {
            errors.push(`${linkPrefix} must be an object.`);
            return;
        }
        const message = link["message"];
        if (!isNonEmptyString(message)) {
            errors.push(`${linkPrefix}.message must be a non-empty string.`);
            return;
        }
        if (!VERSIONED_MESSAGE_PATTERN.test(message)) {
            errors.push(
                `${linkPrefix}.message "${message}" must include a wire version suffix such as .v1.`,
            );
        }
        const publisher = link["publisher"];
        if (!isNonEmptyString(publisher)) {
            errors.push(`${linkPrefix}.publisher must be a non-empty string.`);
        } else {
            if (!workspaceWidgetTypes.includes(publisher)) {
                errors.push(
                    `${linkPrefix}.publisher "${publisher}" is not placed in this workspace.`,
                );
            }
            const widget = context.catalogueByType.get(publisher);
            if (widget && !widget.publishes.includes(message)) {
                errors.push(
                    `${linkPrefix}.publisher "${publisher}" does not publish "${message}".`,
                );
            }
        }
        const subscribers = link["subscribers"];
        if (
            !Array.isArray(subscribers) ||
            subscribers.length === 0 ||
            !subscribers.every(isNonEmptyString)
        ) {
            errors.push(
                `${linkPrefix}.subscribers must be a non-empty array of widget type IDs.`,
            );
            return;
        }
        if (new Set(subscribers).size !== subscribers.length) {
            errors.push(
                `${linkPrefix}.subscribers must not contain duplicates.`,
            );
        }
        for (const subscriber of subscribers) {
            if (!workspaceWidgetTypes.includes(subscriber)) {
                errors.push(
                    `${linkPrefix}.subscriber "${subscriber}" is not placed in this workspace.`,
                );
            }
            const widget = context.catalogueByType.get(subscriber);
            if (widget && !widget.subscribes.includes(message)) {
                errors.push(
                    `${linkPrefix}.subscriber "${subscriber}" does not subscribe to "${message}".`,
                );
            }
        }
    });
    return errors;
}
