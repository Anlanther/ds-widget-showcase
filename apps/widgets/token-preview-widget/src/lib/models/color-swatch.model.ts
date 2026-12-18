import { DsColorTokens } from "@design-system/ui";

export interface ColorSwatch {
    readonly key: keyof DsColorTokens;
    readonly label: string;
    readonly cssVar: string;
}
