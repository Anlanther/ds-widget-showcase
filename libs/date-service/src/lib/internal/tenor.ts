export interface TenorParts {
    years: number;
    months: number;
    weeks: number;
    days: number;
}

export function parseTenor(tenor: string): TenorParts {
    const compact = tenor.replace(/\s+/g, "").toUpperCase();
    if (!/^(?:[+-]?\d+[DWMY])+$/.test(compact)) {
        throw new Error(
            `Invalid tenor "${tenor}". Expected a value such as "1D", "2W", "3M", "1Y", or a combination like "1Y6M".`,
        );
    }

    const parts: TenorParts = { years: 0, months: 0, weeks: 0, days: 0 };
    const tokens = compact.match(/[+-]?\d+[DWMY]/g) ?? [];

    for (const token of tokens) {
        const unit = token.slice(-1);
        const value = Number(token.slice(0, -1));
        switch (unit) {
            case "D":
                parts.days += value;
                break;
            case "W":
                parts.weeks += value;
                break;
            case "M":
                parts.months += value;
                break;
            case "Y":
                parts.years += value;
                break;
            default:
                throw new Error(`Unsupported tenor unit in "${tenor}".`);
        }
    }

    return parts;
}
