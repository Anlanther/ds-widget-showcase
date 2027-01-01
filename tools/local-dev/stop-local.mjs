import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { FIXED_PORTS } from "../ports/lib/ports.mjs";
import { readWidgetInventory } from "../local-widget-host/discovery/widget-discovery.mjs";

const execFileAsync = promisify(execFile);
const FIXED_SERVICE_NAMES = ["showcase", "localWidgetHost", "localBackend"];

async function runCommand(command, args) {
    try {
        const { stdout, stderr } = await execFileAsync(command, args, {
            timeout: 5000,
            windowsHide: true,
        });
        return `${stdout}\n${stderr}`;
    } catch (error) {
        if (error?.code === "ENOENT") {
            return "";
        }
        return `${error?.stdout ?? ""}\n${error?.stderr ?? ""}`;
    }
}

function parsePidLines(output) {
    return [
        ...new Set(
            output
                .split(/\s+/)
                .map((value) => Number(value.trim()))
                .filter((pid) => Number.isInteger(pid) && pid > 0),
        ),
    ];
}

function parseSsPids(output) {
    return [
        ...new Set(
            [...output.matchAll(/\bpid=(\d+)\b/g)]
                .map((match) => Number(match[1]))
                .filter((pid) => Number.isInteger(pid) && pid > 0),
        ),
    ];
}

async function findWindowsListeningPids(port) {
    const output = await runCommand("netstat", ["-ano", "-p", "tcp"]);
    const pids = [];
    for (const line of output.split(/\r?\n/)) {
        if (!/\bLISTENING\b/i.test(line) || !line.includes(`:${port}`)) {
            continue;
        }
        const match = line.match(/\s(\d+)\s*$/);
        if (match) {
            pids.push(Number(match[1]));
        }
    }
    return [...new Set(pids)];
}

async function findListeningPids(port) {
    if (process.platform === "win32") {
        return findWindowsListeningPids(port);
    }

    const lsof = await runCommand("lsof", [
        "-nP",
        `-iTCP:${port}`,
        "-sTCP:LISTEN",
        "-t",
    ]);
    const lsofPids = parsePidLines(lsof);
    if (lsofPids.length > 0) {
        return lsofPids;
    }

    const fuser = await runCommand("fuser", ["-n", "tcp", String(port)]);
    const fuserPids = parsePidLines(fuser);
    if (fuserPids.length > 0) {
        return fuserPids;
    }

    const ss = await runCommand("ss", ["-ltnp", `sport = :${port}`]);
    return parseSsPids(ss);
}

function collectPorts() {
    const entries = FIXED_SERVICE_NAMES.map((name) => ({
        name,
        port: FIXED_PORTS[name],
    }));
    const { widgets, errors } = readWidgetInventory();
    if (errors.length > 0) {
        console.warn(
            "[local-dev] Widget inventory has errors; only fixed service ports will be stopped:",
        );
        for (const error of errors) {
            console.warn(`  - ${error}`);
        }
    }
    for (const widget of widgets) {
        entries.push({
            name: `${widget.project} (${widget.container})`,
            port: widget.port,
        });
    }
    return entries.sort((first, second) => first.port - second.port);
}

const entries = collectPorts();
const stopped = [];
const skipped = [];

for (const entry of entries) {
    const pids = await findListeningPids(entry.port);
    const targetPids = pids.filter((pid) => pid !== process.pid);
    if (targetPids.length === 0) {
        continue;
    }
    for (const pid of targetPids) {
        try {
            process.kill(pid, "SIGTERM");
            stopped.push({ ...entry, pid });
        } catch (error) {
            if (error?.code === "ESRCH") {
                continue;
            }
            skipped.push({
                ...entry,
                pid,
                reason: error instanceof Error ? error.message : String(error),
            });
        }
    }
}

if (stopped.length === 0 && skipped.length === 0) {
    console.log("[local-dev] No local showcase servers were listening.");
} else {
    for (const entry of stopped) {
        console.log(
            `[local-dev] Stopped ${entry.name} on port ${entry.port} (pid ${entry.pid}).`,
        );
    }
    for (const entry of skipped) {
        console.warn(
            `[local-dev] Could not stop ${entry.name} on port ${entry.port} (pid ${entry.pid}): ${entry.reason}`,
        );
    }
}
