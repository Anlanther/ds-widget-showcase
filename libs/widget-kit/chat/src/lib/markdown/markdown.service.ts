import { Service } from "@angular/core";
import DOMPurify from "dompurify";
import { Marked } from "marked";

/**
 * Temporarily closes a trailing unclosed code fence so streaming markdown
 * renders as a code block instead of flashing literal markers.
 */
export function closeUnclosedCodeFences(markdown: string): string {
    const fences = markdown.match(/^```/gm);
    if (!fences || fences.length % 2 === 0) {
        return markdown;
    }
    return `${markdown}\n\`\`\``;
}

@Service()
export class WkMarkdownService {
    private readonly marked = new Marked({ gfm: true, breaks: true });

    render(markdown: string): string {
        const html = this.marked.parse(markdown, { async: false });
        return DOMPurify.sanitize(html);
    }
}
