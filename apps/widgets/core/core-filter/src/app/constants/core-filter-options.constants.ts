import type {
    DsAutocompleteOption,
    DsSelectOption,
} from "@design-system/forms";
import type { CoreRatingOption } from "../models/core-filter-option.model";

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

const COMPANY_VALUES = [
    "Apple",
    "Microsoft",
    "Google",
    "Amazon",
    "Facebook",
    "Tesla",
    "Netflix",
    "IBM",
    "Intel",
    "Oracle",
    "Salesforce",
    "Adobe",
    "Cisco",
    "Nvidia",
    "Qualcomm",
    "PayPal",
    "Spotify",
    "Snap",
    "Zoom",
    "Boeing",
    "Dropbox",
    "eBay",
    "Ford",
    "Hewlett-Packard",
    "JPMorgan",
    "Kellogg",
    "LinkedIn",
    "Motorola",
    "OpenAI",
    "Qualtrics",
    "Reddit",
    "Slack",
    "Uber",
    "Verizon",
    "Walmart",
    "Xerox",
    "Yelp",
] as const;

export const CORE_COUNTRY_OPTIONS: readonly DsSelectOption[] =
    COUNTRY_VALUES.map((country) => ({
        value: country,
        label: country,
    }));

export const CORE_INDUSTRY_OPTIONS: readonly DsAutocompleteOption[] =
    INDUSTRY_VALUES.map((industry) => ({
        value: industry,
        label: industry,
    }));

export const CORE_COMPANY_OPTIONS: readonly DsAutocompleteOption[] =
    COMPANY_VALUES.map((company) => ({
        value: company,
        label: company,
    }));

export const CORE_RATING_OPTIONS: readonly CoreRatingOption[] = [
    { key: "a", label: "A" },
    { key: "b", label: "B" },
    { key: "c", label: "C" },
];
