# Design System Pipe Components

The `@design-system/pipes` package exports shared standalone Angular pipes.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Public API

`src/index.ts` re-exports the following public symbols:

- `DsDatePipe` - date formatting pipe (`dsDate`).

```ts
import { DsDatePipe } from "@design-system/pipes";
```

## Pipes

### `dsDate`

Pure pipe that formats a date input with `DateService.format` from `@date-service/date-service`.
It accepts `DateInput` values (`DateTime`, `Date`, epoch milliseconds, or date string) and returns an empty string for `null`, `undefined`, empty, or invalid input.

| Kind       | Name      | Type                    | Notes                                                                                                   |
| ---------- | --------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| Input      | `value`   | `DateInput \| null \| undefined` | Date input to format.                                                                          |
| Parameter  | `format`  | `string`                | Luxon format tokens; defaults to `DDD` (localized date).                                                |
| Parameter  | `options` | `FormatOptions \| undefined` | Optional `zone` and `locale` options passed to `DateService.format`.                               |

```html
<time [attr.datetime]="entry.sentAt">{{ entry.sentAt | dsDate: "HH:mm:ss" }}</time>
<span>{{ item.createdAt | dsDate: "t" }}</span>
```

Angular `DatePipe` may still be used for template-only formatting, but `dsDate` keeps date formatting backed by `DateService`.
