# Design System Upload and Composer Components

`@design-system/forms` file upload and composer controls.
Rich text editor controls live in [design-system-components-forms-rich-text-editor.md](./design-system-components-forms-rich-text-editor.md).
See [design-system-components-forms.md](./design-system-components-forms.md) for shared conventions, mobile and touch behavior, and public symbols.

## `ds-file-upload`

Drag-and-drop file upload control that implements `ControlValueAccessor` for Angular forms.
`DsFileUploadRejectReason` is `"accept" | "maxSize" | "maxFiles"`, and `DsFileUploadRejection` is `{ file: File; reason: DsFileUploadRejectReason }`.

### When to use

- Use when users need to choose or drop files to upload, with client-side constraints surfaced accessibly.

| Kind   | Name            | Type                               | Notes                                                                                                       |
| ------ | --------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Input  | `label`         | `string \| undefined`              | Default `undefined`; visible label linked to the file input and shows an asterisk when `required`.          |
| Input  | `hint`          | `string \| undefined`              | Default `undefined`; helper text linked with `aria-describedby` when no error is present.                   |
| Input  | `error`         | `string \| undefined`              | Default `undefined`; sets `aria-invalid` and takes `aria-describedby` precedence.                           |
| Input  | `ariaLabel`     | `string \| undefined`              | Default `undefined`; accessible name fallback when no visible `label` exists; falls back to `dropLabel`.    |
| Input  | `name`          | `string \| undefined`              | Default `undefined`; native input name.                                                                     |
| Input  | `id`            | `string \| undefined`              | Default `undefined`; generated when omitted.                                                                |
| Input  | `accept`        | `string \| undefined`              | Default `undefined`; comma-separated extensions, MIME types, or wildcard types enforced on select and drop. |
| Input  | `multiple`      | `boolean`                          | Default `false`; allows selecting or dropping more than one file.                                           |
| Input  | `maxSize`       | `number \| undefined`              | Default `undefined`; maximum size per file in bytes.                                                        |
| Input  | `maxFiles`      | `number \| undefined`              | Default `undefined`; maximum number of files; single mode always allows one file.                           |
| Input  | `size`          | `DsSize \| undefined`              | Default `undefined`; inherits surrounding density when omitted.                                             |
| Input  | `disabled`      | `boolean`                          | Default `false`; combined with the form disabled state.                                                     |
| Input  | `readonly`      | `boolean`                          | Default `false`; blocks selection, drop, and removal while still displaying existing files.                 |
| Input  | `required`      | `boolean`                          | Default `false`; sets native `required` and shows a visual asterisk.                                        |
| Input  | `invalid`       | `boolean`                          | Default `false`; marks the control invalid without a message.                                               |
| Input  | `loading`       | `boolean`                          | Default `false`; shows a spinner, disables interaction, and hides removal controls.                         |
| Input  | `dropLabel`     | `string`                           | Default `Drag and drop files here`; dropzone title and accessible name fallback.                            |
| Input  | `browseLabel`   | `string`                           | Default `Browse files`; browse call to action inside the dropzone.                                          |
| Input  | `dropHint`      | `string \| undefined`              | Default `undefined`; supporting line inside the dropzone.                                                   |
| Input  | `loadingLabel`  | `string`                           | Default `Uploading`; spinner label and dropzone title while loading.                                        |
| Input  | `fileListLabel` | `string`                           | Default `Selected files`; accessible name for the selected file list.                                       |
| Input  | `removeLabel`   | `string`                           | Default `Remove`; prefix for each remove button's accessible label combined with the file name.             |
| Input  | `value`         | `readonly File[]` (two-way)        | Default `[]`; supports `[(value)]` and Angular forms.                                                       |
| Output | `changed`       | `readonly File[]`                  | Emitted with the next file list whenever files are added or removed.                                        |
| Output | `added`         | `readonly File[]`                  | Emitted with the newly accepted files.                                                                      |
| Output | `removed`       | `File`                             | Emitted when a file is removed with its remove button.                                                      |
| Output | `rejected`      | `readonly DsFileUploadRejection[]` | Emitted when files fail `accept`, `maxSize`, or `maxFiles` checks.                                          |
| Output | `focused`       | `FocusEvent`                       | Emitted on focus.                                                                                           |
| Output | `blurred`       | `FocusEvent`                       | Emitted on blur.                                                                                            |

Projection: no content projection slots.

`writeValue` normalizes `File[]`, `FileList`, `null`, and `undefined` to `readonly File[]`, and `setDisabledState` merges the form disabled state with `disabled`.
The file input overlays the dropzone, provides native click, Enter, and Space activation, and is disabled whenever the control is disabled, readonly, or loading.
Dropping files appends to the existing list when `multiple` is true and replaces the existing file otherwise.
Files are checked in order for `accept` match, `maxSize`, and remaining `maxFiles` capacity, and rejected files are reported through `rejected` and an accessible error message under the control.
An `error` input takes precedence over the generated rejection message.
Removing a file notifies the form control, emits `removed` and `changed`, clears any generated rejection message, and returns focus to the file input.
The selected file list shows each name and formatted size, truncates long names, and renders remove buttons only while the control is interactive.

## `ds-composer`

Chat and comment composer that implements `ControlValueAccessor` for the draft text and owns the send/stop and attach controls.
The textarea auto-grows up to `40dvh` and applies `ds.form-text-size` for mobile text entry.

### When to use

- Use for chat messages, comments, and prompt drafts where users send short text and optionally attach files.

| Kind   | Name              | Type                  | Notes                                                                                      |
| ------ | ----------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| Input  | `value`           | `string` (two-way)    | Default `""`; draft text and forms value.                                                  |
| Input  | `placeholder`     | `string`              | Default `Write a message`.                                                                 |
| Input  | `ariaLabel`       | `string`              | Default `Message`; accessible label for the textarea.                                      |
| Input  | `attachLabel`     | `string`              | Default `Attach files`; accessible label for the attach button.                            |
| Input  | `sendLabel`       | `string`              | Default `Send`.                                                                            |
| Input  | `stopLabel`       | `string`              | Default `Stop generating`.                                                                 |
| Input  | `streaming`       | `boolean`             | Default `false`; replaces send with stop and makes Enter a no-op that preserves the draft. |
| Input  | `disabled`        | `boolean`             | Default `false`; combined with the form disabled state.                                    |
| Input  | `readonly`        | `boolean`             | Default `false`; disables submit, attach, and editing.                                     |
| Input  | `showAttach`      | `boolean`             | Default `true`; shows the attach button.                                                   |
| Input  | `clearOnSubmit`   | `boolean`             | Default `true`; clears and calls `onChange("")` after submit.                              |
| Input  | `maxlength`       | `number \| undefined` | Default `undefined`; native max length.                                                    |
| Input  | `rows`            | `number`              | Default `1`; initial textarea rows.                                                        |
| Input  | `size`            | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.                            |
| Output | `submitted`       | `string`              | Emitted with trimmed text on send click or Enter without Shift.                            |
| Output | `stopped`         | `void`                | Emitted when the stop button is activated.                                                 |
| Output | `attachRequested` | `void`                | Emitted when the attach button is activated.                                               |
| Output | `focused`         | `FocusEvent`          | Emitted on focus.                                                                          |
| Output | `blurred`         | `FocusEvent`          | Emitted on blur.                                                                           |

Projection: an `[dsComposerActions]` slot renders in the actions row between the attach button and the send/stop button.

The host exposes `data-streaming="true"` while streaming and `data-disabled="true"` while disabled.
`writeValue` normalizes nullish values to `""`, and `setDisabledState` merges the form disabled state with `disabled`.
Enter without Shift and without IME composition prevents the default action and submits unless `streaming` is true, where it preserves the draft.
Submit ignores disabled, read-only, empty drafts, and streaming; it emits `submitted` with the trimmed text, marks the control touched, and clears the value with `onChange("")` when `clearOnSubmit` is true.
Attach requests are ignored while disabled or read-only, and `stopped` is emitted while the stop button is shown during `streaming`.
