import type { DsAutocompleteOption } from "@design-system/forms";
import type { CoreRatingOption } from "../models/core-filter-option.model";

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
