import { test } from './fixtures/app-fixture';

test.describe('Feature name', () => {
  test('happy path', async ({ examplePage }) => {
    await examplePage.open();
    await examplePage.clickPrimaryButton();
    await examplePage.verifyHeading('Expected result');
  });

  test('error / empty state', async ({ examplePage }) => {
    // Set up mocks or invalid state first, then assert the UI.
    await examplePage.open();
    await examplePage.verifyHeading('Expected result');
  });
});
