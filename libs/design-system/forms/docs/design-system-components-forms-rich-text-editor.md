# Rich Text Editor

`@design-system/forms` rich text editor control.
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-rich-text-editor`

Contenteditable rich text control that implements `ControlValueAccessor`, supports HTML and Markdown values, and renders a configurable formatting toolbar with a link popover and optional source view.

### When to use

- Use for long-form formatted content such as descriptions, notes, comments, or messages that need headings, lists, links, and inline formatting.

Supporting types:

- `DsRichTextEditorFormat`: `"html" | "markdown"`.
- `DsRichTextCommand`: `"undo" | "redo" | "bold" | "italic" | "underline" | "strikethrough" | "bulletList" | "orderedList" | "link" | "removeFormat"`.
- `DsRichTextEditorChange`: `value`, `html`, `markdown`, `text`, `wordCount`, and `characterCount`.
- `DEFAULT_RICH_TEXT_COMMANDS`: default toolbar command list.

| Kind   | Name           | Type                                    | Notes                                                                                                 |
| ------ | -------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Input  | `value`        | `string` (two-way)                      | Default `""`; value in the configured `format`; supports `[(value)]` and Angular forms.               |
| Input  | `format`       | `DsRichTextEditorFormat`                | Default `html`; controls the representation accepted and emitted by `value`.                         |
| Input  | `commands`     | `readonly DsRichTextCommand[]`          | Default `DEFAULT_RICH_TEXT_COMMANDS`; controls which toolbar commands render.                         |
| Input  | `label`        | `string \| undefined`                   | Default `undefined`; visible label and accessible name source.                                       |
| Input  | `hint`         | `string \| undefined`                   | Default `undefined`; helper text linked with `aria-describedby` when no error is present.             |
| Input  | `error`        | `string \| undefined`                   | Default `undefined`; error text; sets invalid state and takes `aria-describedby` precedence.          |
| Input  | `placeholder`  | `string`                                | Default `Start writing...`; empty-state placeholder.                                                  |
| Input  | `disabled`     | `boolean`                               | Default `false`; blocks editing and toolbar actions.                                                  |
| Input  | `readonly`     | `boolean`                               | Default `false`; makes the content non-editable and blocks commands.                                  |
| Input  | `required`     | `boolean`                               | Default `false`; shows a visual asterisk and sets `aria-required`.                                    |
| Input  | `invalid`      | `boolean`                               | Default `false`; applies invalid styling and `aria-invalid` together with `error`.                    |
| Input  | `size`         | `DsSize \| undefined`                   | Default `undefined`; inherits surrounding density when omitted.                                       |
| Input  | `id`           | `string \| undefined`                   | Default `undefined`; editor id generated when omitted.                                                |
| Input  | `ariaLabel`    | `string \| undefined`                   | Default `undefined`; fallback accessible name when no visible `label` is provided.                    |
| Input  | `showToolbar`  | `boolean`                               | Default `true`; renders the formatting toolbar.                                                       |
| Input  | `showSource`   | `boolean`                               | Default `false`; renders the HTML source view toggle and source panel.                                |
| Input  | `showCounts`   | `boolean`                               | Default `true`; renders word and character counts in the footer.                                      |
| Output | `changed`      | `DsRichTextEditorChange`                | Emitted on every content change with the selected `value` plus both HTML and Markdown representations. |
| Output | `focused`      | `FocusEvent`                            | Emitted when the editor receives focus.                                                               |
| Output | `blurred`      | `FocusEvent`                            | Emitted when the editor loses focus.                                                                  |

`writeValue` normalizes strings for the configured format; HTML values are sanitized and Markdown values are stored as provided. The editor keeps a sanitized HTML editing model and converts between HTML and Markdown for supported blocks and inline marks.

Pasted HTML and inserted links are sanitized with an allowlist of tags, attributes, and link schemes. The emitted HTML remains untrusted host content; consumers should sanitize before rendering it in a different trust boundary.

Toolbar commands cover undo, redo, bold, italic, underline, strikethrough, bulleted and numbered lists, link creation and editing through an anchored popover, and clearing formatting. The block select supports paragraph, heading 2, heading 3, quote, and code block. `Ctrl+K` or `Cmd+K` opens the link popover while the editor is focused.
