const { Telegraf, Markup } = require('telegraf');
const express = require('express');
const path = require('path');

const BOT_TOKEN = process.env.BOT_TOKEN || '9072447964:AAGnZEzLQBNmGazn65YGs7y7qoV80njy_j4';
const PORT = process.env.PORT || 3000;
const WEB_APP_URL = process.env.WEB_APP_URL || `http://localhost:${PORT}`;

const bot = new Telegraf(BOT_TOKEN);
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.json({ ok: true, bot: '@hbi_bingo_et_bot' });
});

bot.start(async (ctx) => {
  const firstName = ctx.from?.first_name || 'Player';
  const welcomeText =
    `Baga nagaan dhuftan, ${firstName}! 🎱\n\n` +
    `<b>HBI Bingo (@hbi_bingo_et_bot)</b> taphachuuf qophiidhaa?\n` +
    `Appii taphaa banuuf qabduu armaan gadii cuqaasaa.`;

  const isHttps = WEB_APP_URL.startsWith('https://');
  const keyboard = isHttps
    ? Markup.keyboard([
        [Markup.button.webApp('🎮 Open HBI Bingo', WEB_APP_URL)],
        ['💰 Balance', '📜 Rules']
      ]).resize()
    : Markup.keyboard([
        ['💰 Balance', '📜 Rules'],
        ['ℹ️ Web App Status']
      ]).resize();

  await ctx.reply(welcomeText, {
    parse_mode: 'HTML',
    ...keyboard
  });
});

bot.hears('💰 Balance', async (ctx) => {
  await ctx.reply('💰 Herrega keessan (Demo): <b>0.00 ETB</b>\n\nTapha jalqabuuf Web App banaa.', {
    parse_mode: 'HTML'
  });
});

bot.hears('📜 Rules', async (ctx) => {
  await ctx.reply(
    '📜 <b>Seera HBI Bingo:</b>\n' +
    '1. Kaardii Bingo filadhaa.\n' +
    '2. Lakkoofsota waamaman hordofaa.\n' +
    '3. Sarara ykn paatarnii guutaa mo\'adhaa!',
    { parse_mode: 'HTML' }
  );
});

bot.hears('ℹ️ Web App Status', async (ctx) => {
  await ctx.reply(
    `Server <code>:${PORT}</code> irratti hojjetaa jira.\n` +
    `Qabduu Web App Telegram keessatti akka mul'atuuf <b>HTTPS tunnel</b> (ngrok/cloudflared) qindeessina.`
  );
});

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});

bot.launch()
  .then(() => console.log('HBI Bingo bot (@hbi_bingo_et_bot) is running...'))
  .catch((err) => console.error('Bot launch error:', err));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
