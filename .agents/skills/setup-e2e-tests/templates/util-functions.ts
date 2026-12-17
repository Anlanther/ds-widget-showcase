import { Page } from "@playwright/test";

/** Make the app's API appear unreachable. */
export async function apiUnavailableResponse(page: Page, apiPattern: RegExp) {
  await page.route(apiPattern, (route) => {
    route.fulfill({ status: 404 });
  });
}

/** Return mock data, applying an optional override. */
export function getMockData<T>(base: T, override?: Partial<T>): T {
  return override ? { ...base, ...override } : base;
}

/** Stub a JSON API response for a matching request. */
export async function mockApiResponse(
  page: Page,
  apiPattern: RegExp,
  body: unknown,
) {
  await page.route(apiPattern, (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}
