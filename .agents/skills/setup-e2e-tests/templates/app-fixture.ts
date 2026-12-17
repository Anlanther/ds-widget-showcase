import { test as base } from '@playwright/test';
import { ExamplePage } from '../pages/example-page';
// Import component classes the same way:
// import { ExampleDialog } from '../pages/components/example-dialog';

type AppFixtures = {
  examplePage: ExamplePage;
  // exampleDialog: ExampleDialog;
};

export const test = base.extend<AppFixtures>({
  examplePage: async ({ page }, use) => {
    await use(new ExamplePage(page));
  },
  // exampleDialog: async ({ page }, use) => {
  //   await use(new ExampleDialog(page));
  // },
});

export { expect } from '@playwright/test';
