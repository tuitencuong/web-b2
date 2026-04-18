const { spawn } = require("child_process");
const path = require("path");

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const rootDir = path.resolve(__dirname, "..");

function run(args, env) {
  return spawn(npmCommand, args, {
    cwd: rootDir,
    stdio: "inherit",
    env,
  });
}

const backendEnv = {
  ...process.env,
  PORT: process.env.BACKEND_PORT || "3001",
};

const backend = run(["run", "dev:be"], backendEnv);
const frontend = run(["run", "dev:fe"], process.env);

let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  backend.kill("SIGTERM");
  frontend.kill("SIGTERM");
  process.exit(exitCode);
}

backend.on("exit", (code) => {
  if (shuttingDown) {
    return;
  }

  console.log(`[dev] backend exited with code ${code ?? 0}`);
  shutdown(code ?? 0);
});

frontend.on("exit", (code) => {
  if (shuttingDown) {
    return;
  }

  console.log(`[dev] frontend exited with code ${code ?? 0}`);
  shutdown(code ?? 0);
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
