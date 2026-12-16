import { spawnSync } from "node:child_process";

function runGit(args) {
  return spawnSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
}

const workTreeCheck = runGit(["rev-parse", "--is-inside-work-tree"]);

if (workTreeCheck.status === 0 && workTreeCheck.stdout.trim() === "true") {
  runGit(["config", "core.hooksPath", ".githooks"]);
}
