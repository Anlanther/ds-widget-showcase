const BYTE_UNITS = ["B", "KB", "MB", "GB"] as const;

export function formatBytes(size: number): string {
    if (!Number.isFinite(size) || size < 0) {
        return "0 B";
    }
    let value = size;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
        value /= 1024;
        unitIndex += 1;
    }
    const rounded = unitIndex === 0 ? Math.round(value) : Math.round(value * 10) / 10;
    return `${rounded} ${BYTE_UNITS[unitIndex]}`;
}
