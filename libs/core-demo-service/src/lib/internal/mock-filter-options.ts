import type { FilterOption } from "../core-demo-service.types";

const COUNTRY_VALUES = [
    "United States",
    "Canada",
    "Mexico",
    "United Kingdom",
    "Germany",
    "France",
    "Italy",
    "Spain",
    "Australia",
    "India",
    "Japan",
] as const;

const INDUSTRY_VALUES = [
    "Technology",
    "Finance",
    "Healthcare",
    "Retail",
    "Manufacturing",
    "Energy",
    "Telecommunications",
    "Transportation",
    "Real Estate",
    "Education",
    "Entertainment",
] as const;

function toOptions(values: readonly string[]): readonly FilterOption[] {
    return values.map((value) => ({ value, label: value }));
}

export function createMockCountryOptions(): readonly FilterOption[] {
    return toOptions(COUNTRY_VALUES);
}

export function createMockIndustryOptions(): readonly FilterOption[] {
    return toOptions(INDUSTRY_VALUES);
}
