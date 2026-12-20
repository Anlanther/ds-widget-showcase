import { Pipe, PipeTransform } from "@angular/core";
import { DateService } from "@date-service/date-service";
import type { DateInput, FormatOptions } from "@date-service/date-service";

/**
 * Formats a date input with `DateService.format` using Luxon format tokens.
 */
@Pipe({ name: "dsDate" })
export class DsDatePipe implements PipeTransform {
    transform(
        value: DateInput | null | undefined,
        format = "DDD",
        options?: FormatOptions,
    ): string {
        if (
            value === null ||
            value === undefined ||
            value === "" ||
            !DateService.isValid(value)
        ) {
            return "";
        }
        return DateService.format(value, format, options);
    }
}
