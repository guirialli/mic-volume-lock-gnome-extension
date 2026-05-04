"use strict";

const DEFAULT_INTERVAL = 1000;

function usageText() {
  return [
    "Uso:",
    "  mic-lock --volume <0-100> [--interval <ms>] [--unmute]",
    "",
    "Exemplos:",
    "  node src/index.js --volume 70",
    "  npm start -- --volume 70 --interval 1000 --unmute",
    "",
    "Flags:",
    "  --volume    Porcentagem do volume do microfone (obrigatorio, 0-100)",
    `  --interval  Intervalo de reaplicacao em ms (opcional, padrao ${DEFAULT_INTERVAL})`,
    "  --unmute    Garante que o microfone esteja desmutado",
    "  -h, --help  Mostra esta ajuda"
  ].join("\n");
}

function parseArgs(argv) {
  const options = {
    interval: DEFAULT_INTERVAL,
    unmute: false
  };

  const tokens = [...argv];

  while (tokens.length > 0) {
    const token = tokens.shift();

    if (token === "-h" || token === "--help") {
      return { help: true, usage: usageText() };
    }

    if (token === "--unmute") {
      options.unmute = true;
      continue;
    }

    if (token === "--volume") {
      options.volume = tokens.shift();
      continue;
    }

    if (token.startsWith("--volume=")) {
      options.volume = token.split("=").slice(1).join("=");
      continue;
    }

    if (token === "--interval") {
      options.interval = tokens.shift();
      continue;
    }

    if (token.startsWith("--interval=")) {
      options.interval = token.split("=").slice(1).join("=");
      continue;
    }

    return {
      error: `Argumento desconhecido: ${token}`,
      usage: usageText()
    };
  }

  if (options.volume === undefined) {
    return {
      error: "Voce precisa informar --volume.",
      usage: usageText()
    };
  }

  const volume = Number(options.volume);
  if (!Number.isFinite(volume) || !Number.isInteger(volume)) {
    return {
      error: "O valor de --volume precisa ser um numero inteiro entre 0 e 100.",
      usage: usageText()
    };
  }

  if (volume < 0 || volume > 100) {
    return {
      error: "O valor de --volume precisa estar entre 0 e 100.",
      usage: usageText()
    };
  }

  const interval = Number(options.interval);
  if (!Number.isFinite(interval) || !Number.isInteger(interval) || interval <= 0) {
    return {
      error: "O valor de --interval precisa ser um inteiro positivo (em ms).",
      usage: usageText()
    };
  }

  return {
    options: {
      volume,
      interval,
      unmute: options.unmute
    }
  };
}

module.exports = {
  parseArgs,
  usageText,
  DEFAULT_INTERVAL
};
