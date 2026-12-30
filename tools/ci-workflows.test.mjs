import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const workspaceRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
);
const workflowsDirectory = path.join(workspaceRoot, ".github", "workflows");

function readJobs(workflow) {
    const jobs = [];
    let inJobs = false;
    let currentJob;
    for (const line of workflow.split("\n")) {
        if (/^jobs:\s*$/.test(line)) {
            inJobs = true;
            continue;
        }
        if (inJobs && /^\S/.test(line)) {
            inJobs = false;
            currentJob = undefined;
            continue;
        }
        if (!inJobs) {
            continue;
        }
        const jobMatch = /^ {4}([A-Za-z0-9_-]+):\s*$/.exec(line);
        if (jobMatch) {
            currentJob = { name: jobMatch[1], lines: [] };
            jobs.push(currentJob);
            continue;
        }
        currentJob?.lines.push(line);
    }
    return jobs.map((job) => ({ name: job.name, body: job.lines.join("\n") }));
}

const RUNS_NODE_TOOLING =
    /\bnode\s+(?:tools\/|-|--|\S+\.[cm]?js)|\bnpx\s+|\bnpm\s+(?:run|test|install|exec)\b/;

test("workflow jobs that run Node tooling install dependencies", () => {
    const failures = [];
    let jobCount = 0;
    for (const file of fs
        .readdirSync(workflowsDirectory)
        .filter((name) => /\.ya?ml$/.test(name))) {
        const workflow = fs.readFileSync(
            path.join(workflowsDirectory, file),
            "utf8",
        );
        for (const job of readJobs(workflow)) {
            jobCount += 1;
            if (
                RUNS_NODE_TOOLING.test(job.body) &&
                !/\bnpm ci\b/.test(job.body)
            ) {
                failures.push(`${file}:${job.name}`);
            }
        }
    }
    assert.ok(jobCount > 0, "expected to find workflow jobs");
    assert.deepEqual(failures, []);
});
