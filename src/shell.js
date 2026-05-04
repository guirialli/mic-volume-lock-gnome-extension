"use strict";

const { spawn } = require("node:child_process");

function runCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      reject(error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve({ code, stdout: stdout.trim(), stderr: stderr.trim() });
        return;
      }

      const error = new Error(`Comando falhou: ${command} ${args.join(" ")}`);
      error.code = code;
      error.stdout = stdout.trim();
      error.stderr = stderr.trim();
      reject(error);
    });
  });
}

async function isCommandAvailable(command) {
  try {
    await runCommand("sh", ["-c", `command -v ${command}`]);
    return true;
  } catch (_error) {
    return false;
  }
}

module.exports = {
  runCommand,
  isCommandAvailable
};
