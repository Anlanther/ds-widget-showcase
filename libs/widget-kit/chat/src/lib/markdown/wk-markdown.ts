import {
    Component,
    ElementRef,
    ViewEncapsulation,
    afterRenderEffect,
    effect,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { WkCodeHighlighter } from "./code-highlighter";
import {
    WkMarkdownService,
    closeUnclosedCodeFences,
} from "./markdown.service";

@Component({
    selector: "wk-markdown",
    encapsulation: ViewEncapsulation.None,
    templateUrl: "./wk-markdown.html",
    styleUrl: "./wk-markdown.scss",
    host: {
        class: "wk-markdown-host",
    },
})
export class WkMarkdown {
    private readonly markdown = inject(WkMarkdownService);
    private readonly highlighter = inject(WkCodeHighlighter);
    private readonly containerRef =
        viewChild<ElementRef<HTMLElement>>("container");

    readonly content = input<string>("");
    readonly streaming = input<boolean>(false);

    protected readonly renderedHtml = signal("");

    constructor() {
        effect((onCleanup) => {
            const content = this.content();
            const streaming = this.streaming();
            if (!streaming) {
                this.renderedHtml.set(this.markdown.render(content));
                return;
            }
            if (typeof requestAnimationFrame === "undefined") {
                this.renderedHtml.set(
                    this.markdown.render(closeUnclosedCodeFences(content)),
                );
                return;
            }
            const frame = requestAnimationFrame(() => {
                this.renderedHtml.set(
                    this.markdown.render(
                        closeUnclosedCodeFences(this.content()),
                    ),
                );
            });
            onCleanup(() => cancelAnimationFrame(frame));
        });

        afterRenderEffect(() => {
            this.renderedHtml();
            this.decorate();
        });
    }

    private decorate(): void {
        const container = this.containerRef()?.nativeElement;
        if (!container) {
            return;
        }
        container
            .querySelectorAll<HTMLAnchorElement>("a[href]")
            .forEach((anchor) => {
                const href = anchor.getAttribute("href") ?? "";
                if (/^https?:\/\//i.test(href)) {
                    anchor.setAttribute("target", "_blank");
                    anchor.setAttribute("rel", "noopener noreferrer");
                }
            });

        container
            .querySelectorAll<HTMLElement>("pre")
            .forEach((pre) => this.decorateCodeBlock(pre));
    }

    private decorateCodeBlock(pre: HTMLElement): void {
        if (pre.dataset["decorated"] === "true") {
            return;
        }
        pre.dataset["decorated"] = "true";
        const code = pre.querySelector<HTMLElement>("code");
        const language = this.detectLanguage(code);
        const parent = pre.parentNode;
        if (!parent) {
            return;
        }

        const wrapper = document.createElement("div");
        wrapper.className = "wk-markdown__code";
        parent.insertBefore(wrapper, pre);
        wrapper.appendChild(pre);

        const header = document.createElement("div");
        header.className = "wk-markdown__code-header";
        const languageLabel = document.createElement("span");
        languageLabel.className = "wk-markdown__code-language";
        languageLabel.textContent = language || "code";
        header.appendChild(languageLabel);

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "wk-markdown__copy";
        copyButton.textContent = "Copy";
        copyButton.setAttribute("aria-label", "Copy code");
        copyButton.addEventListener("click", () => {
            void this.copyCode(code?.textContent ?? "", copyButton);
        });
        header.appendChild(copyButton);
        wrapper.insertBefore(header, pre);

        if (!code || !language) {
            return;
        }
        const codeText = code.textContent ?? "";
        void this.highlighter
            .highlight(codeText, language)
            .then((highlighted) => {
                if (highlighted && code.isConnected) {
                    code.innerHTML = highlighted;
                    code.classList.add("hljs");
                }
            });
    }

    private detectLanguage(code: HTMLElement | null): string {
        if (!code) {
            return "";
        }
        const match = code.className.match(/language-([\w-]+)/);
        return match?.[1]?.toLowerCase() ?? "";
    }

    private async copyCode(
        text: string,
        button: HTMLButtonElement,
    ): Promise<void> {
        try {
            await navigator.clipboard.writeText(text);
            button.textContent = "Copied";
            button.setAttribute("aria-label", "Copied");
            globalThis.setTimeout(() => {
                if (button.isConnected) {
                    button.textContent = "Copy";
                    button.setAttribute("aria-label", "Copy code");
                }
            }, 1800);
        } catch {
            // Clipboard access can be denied; leave the label unchanged.
        }
    }
}
