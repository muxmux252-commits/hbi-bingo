const path = require('path');
const express = require('express');
const TelegramBotLib = require('node-telegram-bot-api');
const TelegramBot =
  typeof TelegramBotLib === 'function'
    ? TelegramBotLib
    : TelegramBotLib.TelegramBot || TelegramBotLib.default;

const app = express();
const PORT = process.env.PORT || 3000;
const token = process.env.BOT_TOKEN;
const webAppUrl =
  process.env.WEBAPP_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'https://hbi-bingo.onrender.com';

if (!token) {
  console.error('BOT_TOKEN is missing! Set BOT_TOKEN in environment variables.');
  process.exit(1);
}

if (typeof TelegramBot !== 'function') {
  console.error('TelegramBot constructor not found in node-telegram-bot-api');
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('sendFile error:', err.message, 'path:', indexPath, '__dirname:', __dirname);
      res
        .status(200)
        .send(`HBI Bingo server is running! (sendFile error: ${err.message})`);
    }
  });
});

bot.onText(/^\/start(?:\s+.*)?$/i, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(
    chatId,
    'Baga nagaan dhuftan gara HBI Bingo! Tapha jalqabuuf button gadii cuqaasaa:',
    {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: 'Open HBI Bingo',
              web_app: { url: webAppUrl }
            }
          ]
        ]
      }
    }
  );

bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message);
});

const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

let isShuttingDown = false;
const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`Received ${signal}. Shutting down gracefully...`);

  try {
    if (bot.isPolling()) {
      await bot.stopPolling();
    }
  } catch (err) {
    console.error('Error stopping polling:', err.message);
  }

  server.close(() => {
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 5000).unref();
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
});
