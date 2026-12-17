export enum URL {
  /** Dev server root; must match webServer.url in playwright.config.ts. */
  LOCAL_APP = "http://localhost:3000/",
  /** API endpoint the app calls (adjust path/port to the project). */
  LOCAL_API = "http://localhost:3000/api",
}
