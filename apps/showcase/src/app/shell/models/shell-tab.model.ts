import type { TabConfig } from "../../features/workbench/models/workbench.model";

export interface ShellTab extends TabConfig {
    readonly slug?: string;
}
