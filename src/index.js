#!/usr/bin/env node
"use strict";

const { parseArgs } = require("./cli");
const { createMicLocker } = require("./mic-locker");
const { isCommandAvailable } = require("./shell");

async function main() {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help) {
    console.log(parsed.usage);
    process.exit(0);
  }

  if (parsed.error) {
    console.error(`Erro: ${parsed.error}`);
    console.error("");
    console.error(parsed.usage);
    process.exit(1);
  }

  const hasWpctl = await isCommandAvailable("wpctl");
  if (!hasWpctl) {
    console.error("Erro: comando 'wpctl' nao encontrado no PATH.");
    console.error("Verifique se PipeWire + WirePlumber estao instalados e ativos no sistema.");
    process.exit(1);
  }

  const locker = createMicLocker(parsed.options);

  const shutdown = () => {
    if (!locker.getStatus().running) {
      return;
    }

    locker.stopMicLock();
    console.log("\nEncerrando mic-lock com seguranca. Ate mais!");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  console.log(
    `Iniciando mic-lock: volume=${parsed.options.volume}% interval=${parsed.options.interval}ms unmute=${parsed.options.unmute}`
  );

  await locker.startMicLock();
}

main().catch((error) => {
  console.error("Erro fatal:", error?.message || error);
  process.exit(1);
});
