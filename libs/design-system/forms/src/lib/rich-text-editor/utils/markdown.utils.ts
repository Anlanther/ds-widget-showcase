import {
    escapeHtml,
    isSafeRichTextHref,
    sanitizeRichTextHtml,
} from "./sanitize.utils";

function escapeMarkdownText(value: string): string {
    return value
        .replace(/\\/g, "\\\\")
        .replace(/`/g, "\\`")
        .replace(/([*_~[\]]])/g, "\\$1");
}

function inlineMarkdown(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
        return escapeMarkdownText(node.textContent ?? "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return "";
    }
    const element = node as HTMLElement;
    const tag = element.tagName;
    const children = Array.from(element.childNodes)
        .map((child) => inlineMarkdown(child))
        .join("");

    switch (tag) {
        case "BR":
            return "\n";
        case "STRONG":
        case "B":
            return `**${children}**`;
        case "EM":
        case "I":
            return `*${children}*`;
        case "U":
            return `<u>${children}</u>`;
        case "S":
        case "STRIKE":
        case "DEL":
            return `~~${children}~~`;
        case "CODE": {
            const text = (element.textContent ?? "").replace(/`/g, "\\`");
            return "`" + text + "`";
        }
        case "A": {
            const href = element.getAttribute("href")?.trim() ?? "";
            if (!href || !isSafeRichTextHref(href)) {
                return children;
            }
            return `[${children}](${href})`;
        }
        default:
            return children;
    }
}

function blockMarkdown(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
        return escapeMarkdownText(node.textContent ?? "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
        return "";
    }
    const element = node as HTMLElement;
    const tag = element.tagName;
    const inlineChildren = () =>
        Array.from(element.childNodes)
            .map((child) => inlineMarkdown(child))
            .join("")
            .trim();

    switch (tag) {
        case "H2":
            return `## ${inlineChildren()}\n\n`;
        case "H3":
            return `### ${inlineChildren()}\n\n`;
        case "P":
        case "DIV":
            return `${inlineChildren()}\n\n`;
        case "BLOCKQUOTE": {
            const content = inlineChildren()
                .split("\n")
                .map((line) => `> ${line}`)
                .join("\n");
            return `${content}\n\n`;
        }
        case "PRE": {
            const code = (element.textContent ?? "").replace(/```/g, "\\```");
            return "```\n" + code.trimEnd() + "\n```\n\n";
        }
        case "UL":
            return (
                Array.from(element.children)
                    .map(
                        (child) =>
                            `- ${Array.from(child.childNodes)
                                .map((grandchild) => inlineMarkdown(grandchild))
                                .join("")
                                .trim()}`,
                    )
                    .join("\n") + "\n\n"
            );
        case "OL":
            return (
                Array.from(element.children)
                    .map(
                        (child, index) =>
                            `${index + 1}. ${Array.from(child.childNodes)
                                .map((grandchild) => inlineMarkdown(grandchild))
                                .join("")
                                .trim()}`,
                    )
                    .join("\n") + "\n\n"
            );
        case "BR":
            return "\n";
        default:
            return Array.from(element.childNodes)
                .map((child) => blockMarkdown(child))
                .join("");
    }
}

export function htmlToMarkdown(html: string): string {
    if (typeof document === "undefined") {
        return html;
    }
    const doc = document.implementation.createHTMLDocument(
        "ds-rich-text-markdown",
    );
    const container = doc.createElement("div");
    container.innerHTML = sanitizeRichTextHtml(html);
    return Array.from(container.childNodes)
        .map((node) => blockMarkdown(node))
        .join("")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function inlineMarkdownToHtml(raw: string): string {
    const codeSpans: string[] = [];
    let text = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code: string) => {
        const index = codeSpans.length;
        codeSpans.push(`<code>${code}</code>`);
        return `\uE000${index}\uE001`;
    });
    text = text.replace(
        /\[([^\]]+)\]\(([^)\s]+)\)/g,
        (_, label: string, url: string) => {
            if (!isSafeRichTextHref(url)) {
                return label;
            }
            return `<a href="${url}">${label}</a>`;
        },
    );
    text = text
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/__([^_]+)__/g, "<strong>$1</strong>")
        .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
        .replace(/~~([^~]+)~~/g, "<s>$1</s>")
        .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, "<u>$1</u>");
    return text.replace(
        /\uE000(\d+)\uE001/g,
        (_, index: string) => codeSpans[Number(index)] ?? "",
    );
}

export function markdownToHtml(markdown: string): string {
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
    const output: string[] = [];
    let paragraph: string[] = [];
    let listType: "ul" | "ol" | null = null;
    let listItems: string[] = [];
    let quoteLines: string[] = [];
    let codeLines: string[] = [];
    let inCode = false;

    const flushParagraph = (): void => {
        if (paragraph.length > 0) {
            output.push(`<p>${inlineMarkdownToHtml(paragraph.join(" "))}</p>`);
            paragraph = [];
        }
    };
    const flushList = (): void => {
        if (listType && listItems.length > 0) {
            output.push(
                `<${listType}>${listItems
                    .map((item) => `<li>${inlineMarkdownToHtml(item)}</li>`)
                    .join("")}</${listType}>`,
            );
        }
        listType = null;
        listItems = [];
    };
    const flushQuote = (): void => {
        if (quoteLines.length > 0) {
            output.push(
                `<blockquote>${quoteLines
                    .map((line) => `<p>${inlineMarkdownToHtml(line)}</p>`)
                    .join("")}</blockquote>`,
            );
            quoteLines = [];
        }
    };
    const flushAll = (): void => {
        flushParagraph();
        flushList();
        flushQuote();
    };

    for (const line of lines) {
        if (/^```/.test(line.trim())) {
            if (inCode) {
                output.push(
                    `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
                );
                codeLines = [];
                inCode = false;
            } else {
                flushAll();
                inCode = true;
            }
            continue;
        }
        if (inCode) {
            codeLines.push(line);
            continue;
        }
        if (line.trim() === "") {
            flushAll();
            continue;
        }
        const heading = /^(##|###)\s+(.*)$/.exec(line);
        if (heading) {
            flushAll();
            const tag = heading[1] === "##" ? "h2" : "h3";
            output.push(
                `<${tag}>${inlineMarkdownToHtml(heading[2].trim())}</${tag}>`,
            );
            continue;
        }
        const quote = /^>\s?(.*)$/.exec(line);
        if (quote) {
            flushParagraph();
            flushList();
            quoteLines.push(quote[1]);
            continue;
        }
        const bullet = /^[-*]\s+(.*)$/.exec(line);
        if (bullet) {
            flushParagraph();
            flushQuote();
            if (listType && listType !== "ul") {
                flushList();
            }
            listType = "ul";
            listItems.push(bullet[1]);
            continue;
        }
        const ordered = /^\d+\.\s+(.*)$/.exec(line);
        if (ordered) {
            flushParagraph();
            flushQuote();
            if (listType && listType !== "ol") {
                flushList();
            }
            listType = "ol";
            listItems.push(ordered[1]);
            continue;
        }
        flushList();
        flushQuote();
        paragraph.push(line.trim());
    }

    if (inCode) {
        output.push(
            `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
        );
    }
    flushAll();
    return sanitizeRichTextHtml(output.join(""));
}
