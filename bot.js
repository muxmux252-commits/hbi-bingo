const express = require('express');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const WEB_APP_URL = process.env.WEB_APP_URL || 'https://hbi-bingo.onrender.com';

if (!BOT_TOKEN) {
  console.error('BOT_TOKEN is missing!');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send('HBI Bingo server is running');
});

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  bot.sendMessage(chatId, 'Baga nagaan dhuftan gara HBI Bingo!', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Open HBI Bingo', web_app: { url: WEB_APP_URL } }]
      ]
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

const stopBot = (signal) => {
  try {
    bot.stop(signal);
  } catch (err) {
    // Bot hin jalqabne yoo ta'e homaa hin godhu
  }
  process.exit(0);
};

process.once('SIGINT', () => stopBot('SIGINT'));
process.once('SIGTERM', () => stopBot('SIGTERM'));
