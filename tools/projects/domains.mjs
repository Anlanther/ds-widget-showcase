/**
 * Provisional financial domain taxonomy for ownership records and tags.
 * Domain is a business responsibility label; it is not a permission or placement boundary.
 */
export const DOMAIN_IDS = [
    "core",
    "investment-research",
    "portfolio-management",
    "trading-execution",
    "asset-servicing",
    "investor-servicing",
    "advisory-guidance",
    "client-onboarding",
    "client-relationship-management",
    "client-reporting",
    "product-fund-lifecycle",
    "distribution-marketing",
    "stewardship",
    "compliance",
    "financial-crime",
    "risk-management",
    "regulatory-reporting",
    "finance-accounting",
    "treasury-capital",
    "people-rewards",
    "data-governance",
    "analytics-reporting",
    "workflow-automation",
    "records-document-management",
    "internal-audit-assurance",
    "facilities-workplace",
    "technology-service-management",
];

export const DOMAIN_ID_SET = new Set(DOMAIN_IDS);
