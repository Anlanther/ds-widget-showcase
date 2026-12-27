import { toPosixPath } from "../../shared/text/text.mjs";

const DASH_PATTERN = /[\u2013\u2014]/u;

export function checkDashCharacters(filePath, lines, errors) {
    const relativeFile = toPosixPath(filePath);
    for (let index = 0; index < lines.length; index += 1) {
        if (DASH_PATTERN.test(lines[index])) {
            errors.push({
                file: relativeFile,
                line: index + 1,
                message:
                    "Repository Markdown must not contain em or en dash characters.",
            });
        }
    }
}
