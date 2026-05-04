"use strict";

const { runCommand } = require("./shell");

const DEFAULT_SOURCE = "@DEFAULT_AUDIO_SOURCE@";

function now() {
  return new Date().toISOString();
}

function createMicLocker({
  volume,
  interval = 1000,
  unmute = false,
  source = DEFAULT_SOURCE,
  commandRunner = runCommand,
  logger = console
}) {
  let timer = null;
  let isRunning = false;
  let isApplying = false;

  async function applyVolume() {
    if (isApplying) {
      return;
    }

    isApplying = true;

    try {
      await commandRunner("wpctl", ["set-volume", source, `${volume}%`]);

      if (unmute) {
        await commandRunner("wpctl", ["set-mute", source, "0"]);
      }

      logger.log(`[${now()}] Volume aplicado: ${volume}% (${source})${unmute ? " + unmute" : ""}`);
    } catch (error) {
      const details = error.stderr || error.message || String(error);
      logger.error(`[${now()}] Falha ao aplicar volume: ${details}`);
    } finally {
      isApplying = false;
    }
  }

  async function startMicLock() {
    if (isRunning) {
      return;
    }

    isRunning = true;
    await applyVolume();
    timer = setInterval(() => {
      void applyVolume();
    }, interval);
  }

  function stopMicLock() {
    if (!isRunning) {
      return;
    }

    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    isRunning = false;
  }

  function getStatus() {
    return {
      running: isRunning
    };
  }

  return {
    startMicLock,
    stopMicLock,
    getStatus
  };
}

module.exports = {
  createMicLocker,
  DEFAULT_SOURCE
};
