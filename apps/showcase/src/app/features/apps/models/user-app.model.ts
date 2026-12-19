import type { DsCardIconTone } from "@design-system/ui";
import { createUuid } from "../../../core/utils/create-uuid";

export interface UserApp {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
    readonly createdAt: string;
}

export interface CreateAppValue {
    readonly name: string;
    readonly description: string;
    readonly category: string;
    readonly tags: readonly string[];
    readonly icon: string;
    readonly iconTone: DsCardIconTone;
}

export function createUserAppId(): string {
    return `created:${createUuid()}`;
}
