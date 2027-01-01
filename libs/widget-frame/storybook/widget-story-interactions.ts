import { fireEvent, waitFor, within } from "storybook/test";

export interface ClickTestIdOptions {
    readonly timeout?: number;
    readonly requireEnabled?: boolean;
}

export function waitForTestId(
    container: HTMLElement,
    testId: string,
    timeout = 5000,
): Promise<HTMLElement> {
    const canvas = within(container);
    return waitFor(() => canvas.getByTestId(testId), { timeout });
}

export async function clickTestId(
    container: HTMLElement,
    testId: string,
    options: ClickTestIdOptions = {},
): Promise<void> {
    const timeout = options.timeout ?? 5000;
    const canvas = within(container);
    const target = await waitFor(
        () => {
            const host = canvas.getByTestId(testId);
            const button = host.querySelector("button") ?? host;
            if (
                options.requireEnabled &&
                (button as HTMLButtonElement).disabled
            ) {
                throw new Error(`Control "${testId}" is not enabled yet.`);
            }
            return button;
        },
        { timeout },
    );
    await fireEvent.click(target);
}

export async function fillInputTestId(
    container: HTMLElement,
    testId: string,
    value: string,
    timeout = 5000,
): Promise<void> {
    const host = await waitForTestId(container, testId, timeout);
    const input = host.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        "input, textarea",
    );
    if (!input) {
        throw new Error(`Input "${testId}" is not rendered.`);
    }
    await fireEvent.input(input, { target: { value } });
}

export async function clickText(
    container: HTMLElement,
    text: string,
    timeout = 5000,
): Promise<void> {
    const canvas = within(container);
    const element = await waitFor(
        () => {
            const found = canvas.queryByText(text);
            if (!found) {
                throw new Error(`Text "${text}" is not rendered yet.`);
            }
            return found;
        },
        { timeout },
    );
    await fireEvent.click(element);
}
