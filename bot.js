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


// hbi-register-and-menu-setup
(function setupHbiRegistrationAndMenu() {
  if (typeof bot === "undefined" || !bot) return;

  const registeredUsers = new Map();
  const WEB_APP_URL = process.env.WEB_APP_URL || "https://hbi-bingo.onrender.com";

  function mainReplyMenu() {
    return {
      reply_markup: {
        resize_keyboard: true,
        keyboard: [
          [{ text: "Play Game", web_app: { url: WEB_APP_URL } }],
          [{ text: "Account Status" }, { text: "Report Payment" }],
          [{ text: "Request Payout" }],
          [{ text: "Transfer Credit" }, { text: "Invite" }, { text: "How to Play" }],
          [{ text: "Support" }, { text: "Join Official Channel" }]
        ]
      }
    };
  }

  function phoneRequestMenu() {
    return {
      reply_markup: {
        resize_keyboard: true,
        one_time_keyboard: true,
        keyboard: [
          [{ text: "Share Phone Number", request_contact: true }]
        ]
      }
    };
  }

  if (typeof bot.setMyCommands === "function") {
    bot.setMyCommands([
      { command: "start", description: "Start & Register" },
      { command: "play", description: "Play Game" },
      { command: "deposit", description: "Report Payment / Deposit" },
      { command: "balance", description: "Account Status / Balance" },
      { command: "withdraw", description: "Request Payout / Withdraw" },
      { command: "transfer", description: "Transfer Credit" },
      { command: "instruction", description: "How to play" },
      { command: "invite", description: "Invite friends" },
      { command: "support", description: "Support" }
    ]).catch((e) => console.error("setMyCommands error:", e.message));
  }

  bot.onText(new RegExp("^/start(?:\\s+.*)?$", "i"), async (msg) => {
    try {
      const chatId = msg.chat.id;
      const firstName = (msg.from && msg.from.first_name) ? msg.from.first_name : "Player";
      const existing = registeredUsers.get(chatId);

      if (existing && existing.phone) {
        await bot.sendMessage(
          chatId,
          "Baga nagaan dhuftan, *" + firstName + "*!\nLakkoofsa bilbilaa: *" + existing.phone + "*\n\nMenu gadii fayyadamuun taphadhaa.",
          Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())
        );
        return;
      }

      registeredUsers.set(chatId, {
        id: msg.from ? msg.from.id : null,
        firstName,
        username: (msg.from && msg.from.username) ? msg.from.username : "",
        phone: null
      });

      await bot.sendMessage(
        chatId,
        "Baga gara *HBI Bingo* nagaan dhuftan, *" + firstName + "*!\n\nGalmaa'uuf (Register) jalqaba button *Share Phone Number* gadii tuquun lakkoofsa bilbilaa keessan ergaa.",
        Object.assign({ parse_mode: "Markdown" }, phoneRequestMenu())
      );
    } catch (e) {
      console.error("/start error:", e.message);
    }
  });

  bot.on("contact", async (msg) => {
    try {
      if (!msg.contact) return;
      const chatId = msg.chat.id;
      const phone = msg.contact.phone_number || "";
      const firstName = (msg.from && msg.from.first_name) ? msg.from.first_name : (msg.contact.first_name || "Player");

      registeredUsers.set(chatId, {
        id: (msg.from && msg.from.id) ? msg.from.id : msg.contact.user_id,
        firstName,
        username: (msg.from && msg.from.username) ? msg.from.username : "",
        phone
      });

      await bot.sendMessage(
        chatId,
        "Galmaa'iin keessan milkaa'eera!\nLakkoofsi bilbilaa keessanii: *" + phone + "*",
        Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())
      );
    } catch (e) {
      console.error("contact error:", e.message);
    }
  });

  bot.on("message", async (msg) => {
    try {
      const chatId = msg.chat ? msg.chat.id : null;
      const text = (msg.text || "").trim();
      if (!chatId || !text || text.startsWith("/")) return;
      if (text === "Share Phone Number") return;

      const user = registeredUsers.get(chatId);
      if (!user || !user.phone) {
        await bot.sendMessage(
          chatId,
          "Mee jalqaba *Share Phone Number* tuquun lakkoofsa bilbilaa keessan *share* godhaa.",
          Object.assign({ parse_mode: "Markdown" }, phoneRequestMenu())
        );
        return;
      }

      if (text === "Account Status") {
        await bot.sendMessage(
          chatId,
          "Account Status:\nPhone: *" + user.phone + "*\nBalance: *0.00 Birr*\nBonus: *0 Birr*",
          Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())
        );
      } else if (text === "Report Payment") {
Promise.resolve().catch(() => {});
      } else if (text === "Request Payout") {
        await bot.sendMessage(
          chatId,
          "Qarshii baasuuf (Withdraw): *10%* fee ni jira. *Play Game* -> *Withdraw* fayyadamaa.",
          Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())
        );
      } else if (text === "Transfer Credit") {
        await bot.sendMessage(chatId, "Transfer Credit dhiheenyatti ni banama.", mainReplyMenu());
      } else if (text === "Invite") {
        const botUser = process.env.BOT_USERNAME || "hbi_bingo_et_bot";
        await bot.sendMessage(chatId, "Hiriyoota keessan affeeraa:\nhttps://t.me/" + botUser + "?start=" + chatId, mainReplyMenu());
      } else if (text === "How to Play") {
        await bot.sendMessage(
          chatId,
          "1. *Play Game* banaa.\n2. Cartella filadhaa.\n3. *Play* tuquun lakkoofsa yaamamu hordofaa.",
          Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())
        );
      } else if (text === "Support") {
Promise.resolve().catch(() => {});
      } else if (text === "Join Official Channel") {
        await bot.sendMessage(chatId, "Channel keenya irratti hirmaadhaa.", mainReplyMenu());
      }
    } catch (e) {
      console.error("message handler error:", e.message);
    }
  });

  bot.onText(new RegExp("^/play$", "i"), (msg) => {
    bot.sendMessage(msg.chat.id, "Tapha banuuf *Play Game* tuqaa:", Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())).catch(() => {});
  });
  bot.onText(new RegExp("^/deposit$", "i"), (msg) => {
Promise.resolve().catch(() => {});
  });
  bot.onText(new RegExp("^/balance$", "i"), (msg) => {
    const u = registeredUsers.get(msg.chat.id);
    bot.sendMessage(msg.chat.id, "Phone: *" + (u && u.phone ? u.phone : "Hin galmaa'amne") + "*\nBalance: *0.00 Birr*", Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())).catch(() => {});
  });
  bot.onText(new RegExp("^/withdraw$", "i"), (msg) => {
    bot.sendMessage(msg.chat.id, "Withdraw gochuuf *Play Game* keessaa *Withdraw* fayyadamaa (10% fee).", Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())).catch(() => {});
  });
  bot.onText(new RegExp("^/instruction$", "i"), (msg) => {
    bot.sendMessage(msg.chat.id, "Cartella filadhaa -> *Play* tuqaa -> Lakkoofsa sagaleedhaan yaamamu hordofaa.", Object.assign({ parse_mode: "Markdown" }, mainReplyMenu())).catch(() => {});
  });
  bot.onText(new RegExp("^/invite$", "i"), (msg) => {
    const botUser = process.env.BOT_USERNAME || "hbi_bingo_et_bot";
    bot.sendMessage(msg.chat.id, "Link affeerraa: https://t.me/" + botUser + "?start=" + msg.chat.id, mainReplyMenu()).catch(() => {});
  });
  bot.onText(new RegExp("^/support$", "i"), (msg) => {
Promise.resolve().catch(() => {});
  });
})();


// hbi-render-port-and-safe-errors
(function setupRenderPortAndSafeErrors() {
  const http = require("http");
  const port = Number(process.env.PORT || 10000);

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason && reason.message ? reason.message : reason);
  });

  process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err && err.message ? err.message : err);
  });

  if (typeof app !== "undefined" && app && typeof app.listen === "function") {
    return;
  }

  const server = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("HBI Bingo server is running");
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.log("Port " + port + " already in use by existing server.");
    } else {
      console.error("HTTP server error:", err.message);
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log("Fallback HTTP server listening on port " + port);
  });
})();


// hbi-show-all-buttons
(function setupHbiFullMenu() {
  if (typeof bot === "undefined" || !bot) return;

  const fullKeyboard = {
    reply_markup: {
      resize_keyboard: true,
      keyboard: [
        ["Play Game"],
        ["Account Status", "Report Payment"],
        ["Request Payout"],
        ["Transfer Credit", "Invite", "How to Play"],
        ["Support", "Join Official Channel"]
      ]
    }
  };

  bot.onText(/^\/start(?:\s+.*)?$/i, (msg) => {
    setTimeout(() => {
      bot.sendMessage(
        msg.chat.id,
        "Baga nagaan gara *HBI Bingo* dhuftan! Menu gadii filachuun itti fufaa:",
        Object.assign({ parse_mode: "Markdown" }, fullKeyboard)
      ).catch(() => {});
    }, 350);
  });

  bot.on("contact", (msg) => {
    setTimeout(() => {
      bot.sendMessage(
        msg.chat.id,
        "Menu guutuu argattanii jirtu:",
        fullKeyboard
      ).catch(() => {});
    }, 500);
  });
})();


// hbi-start-share-contact-and-menu
(function setupStartShareContactAndMenu() {
  if (typeof bot === "undefined" || !bot) return;

  const shareContactKeyboard = {
    reply_markup: {
      resize_keyboard: true,
      one_time_keyboard: false,
      keyboard: [
        [{ text: "Share Phone Number", request_contact: true }],
        ["Play Game"],
        ["Account Status", "Report Payment"],
        ["Request Payout"],
        ["Transfer Credit", "Invite", "How to Play"],
        ["Support", "Join Official Channel"]
      ]
    }
  };

  bot.onText(/^\/start(?:\s+.*)?$/i, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
      chatId,
      "Baga nagaan gara *HBI Bingo* dhuftan!\n\nGalmaa'uuf *Share Phone Number* tuqaa, akkasumas *menu* gadii keessaa filannoo keessan fayyadamaa:",
      Object.assign({ parse_mode: "Markdown" }, shareContactKeyboard)
    ).catch(() => {});
  });

  bot.on("contact", (msg) => {
    const chatId = msg.chat.id;
    const phone = msg.contact && msg.contact.phone_number ? msg.contact.phone_number : "";
    bot.sendMessage(
      chatId,
      "Galmaa'iin keessan milkaa'eera!" + (phone ? "\nBilbila: *" + phone + "*" : "") + "\nAmma *menu* guutuu fayyadamuu dandeessu:",
      Object.assign({ parse_mode: "Markdown" }, shareContactKeyboard)
    ).catch(() => {});
  });
})();


(function setupCleanSupportChat() {
  if (typeof bot === "undefined" || !bot) return;

  const supportTarget = process.env.SUPPORT_USERNAME || "@hbi_bingo_et_bot";
  const cleanUser = supportTarget.replace(/^@/, "");
  const supportUrl = "https://t.me/" + cleanUser;

  function sendSupportChat(chatId) {
    bot.sendMessage(
      chatId,
      "Gargaarsaaf (*Support*) kallattiin *chat* banuuf *button* gadii tuqaa:",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Chat with Support", url: supportUrl }]
          ]
        }
      }
    ).catch(() => {});
  }

  bot.onText(/^(?:\/?support)$/i, (msg) => {
    sendSupportChat(msg.chat.id);
  });

  bot.on("message", (msg) => {
    if (!msg || !msg.text) return;
    const t = msg.text.trim();
    if (/^(?:\/?support)$/i.test(t)) {
      sendSupportChat(msg.chat.id);
    }
  });
})();

// hbi-invite-handler
(function setupHbiInviteHandler() {
  if (typeof bot === "undefined" || !bot) return;

  const botUsername = (process.env.BOT_USERNAME || "hbi_bingo_et_bot").replace(/^@/, "");

  function sendInviteLink(msg) {
    if (!msg || !msg.chat || !msg.chat.id) return;
    const userId = msg.from && msg.from.id ? msg.from.id : msg.chat.id;
    const inviteUrl = "https://t.me/" + botUsername + "?start=" + userId;

    bot.sendMessage(
      msg.chat.id,
      "Hiriyoota keessan affeeraa:\n" + inviteUrl,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: "Share Invite Link", url: "https://t.me/share/url?url=" + encodeURIComponent(inviteUrl) + "&text=" + encodeURIComponent("HBI Bingo irratti na waliin taphadhaa!") }]
          ]
        }
      }
    ).catch((err) => {
      console.error("Invite sendMessage error:", err.message);
    });
  }

  bot.onText(/^\/?invite(?:@\w+)?$/i, (msg) => {
    sendInviteLink(msg);
  });

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    if (/^(?:\/?invite)$/i.test(msg.text.trim())) {
      sendInviteLink(msg);
    }
  });
})();

// hbi-support-direct-chat
(function setupHbiSupportChatButton() {
  if (typeof bot === "undefined" || !bot) return;

  const rawTarget = process.env.SUPPORT_USERNAME || "@hbi_bingo_et_bot";
  const cleanTarget = String(rawTarget).trim().replace(/^@/, "");
  const chatUrl = "https://t.me/" + cleanTarget;

  function replyWithSupportChat(msg) {
    if (!msg || !msg.chat || !msg.chat.id) return;
    bot.sendMessage(
      msg.chat.id,
      "Gargaarsaaf (*Support*) kallattiin *chat* banuuf *button* gadii tuqaa:",
      {
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "Chat with Support", url: chatUrl }]
          ]
        }
      }
    ).catch((err) => {
      console.error("Support sendMessage error:", err.message);
    });
  }

  bot.onText(/^\/?support(?:@\w+)?$/i, (msg) => {
    replyWithSupportChat(msg);
  });

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    if (/^(?:\/?support)$/i.test(msg.text.trim())) {
      replyWithSupportChat(msg);
    }
  });
})();

// hbi-409-conflict-guard
(function setup409ConflictGuard() {
  if (typeof bot === "undefined" || !bot) return;

  let restarting = false;
  bot.on("polling_error", (err) => {
    const msg = err && err.message ? err.message : String(err);
    if (msg.includes("409") && !restarting) {
      restarting = true;
      console.warn("409 polling conflict detected, backing off for 8s...");
      bot.stopPolling().catch(() => {}).finally(() => {
        setTimeout(() => {
          restarting = false;
          bot.startPolling().catch(() => {});
        }, 8000);
      });
    }
  });
})();


(function setupHbiAdminCredit() {
  if (typeof bot === "undefined" || !bot) return;

  const ADMIN_IDS = (process.env.ADMIN_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);

  function isAdmin(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id) : "";
    if (!uid) return false;
    if (ADMIN_IDS.length > 0) return ADMIN_IDS.includes(uid);
    return false;
  }

  bot.onText(/^\/addcredit(?:@\w+)?\s+(\d+)\s+(\d+(?:\.\d+)?)$/i, (msg, match) => {
    if (!isAdmin(msg)) return;
    const targetUserId = match[1];
    const amount = Number(match[2]);
    if (!amount || amount <= 0) return;

    // Yoo global/db object jiraate dabarsuuf
    if (typeof global.hbiAddCredit === "function") {
      global.hbiAddCredit(targetUserId, amount);
    }

    bot.sendMessage(
      msg.chat.id,
      "User ID *" + targetUserId + "* irratti *credit* *" + amount + "* dabarsameera."
    ).catch(() => {});

    bot.sendMessage(
      targetUserId,
      "Kaffaltiin keessan mirkanaa'eera! *Credit* *" + amount + "* *account* keessan irratti dabarsameera."
    ).catch(() => {});
  });
})();


(function setupHbiAdminCredit() {
  if (typeof bot === "undefined" || !bot) return;

  const DEFAULT_ADMINS = ["8634576500"];

  function getAdminIds() {
    const envList = (process.env.ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return envList.length > 0 ? envList : DEFAULT_ADMINS;
  }

  function isAdminMsg(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id).trim() : "";
    if (!uid) return false;
    return getAdminIds().includes(uid);
  }

  function handleAddCreditText(msg) {
    if (!msg || typeof msg.text !== "string") return false;
    const trimmed = msg.text.trim();
    const m = trimmed.match(/^\/?addcredit(?:@\w+)?\s+(\d+)\s+(\d+(?:\.\d+)?)$/i);
    if (!m) return false;

    if (!isAdminMsg(msg)) {
      bot.sendMessage(msg.chat.id, "Command kun admin qofaaf heeyyamameera.").catch(() => {});
      return true;
    }

    const targetUserId = m[1];
    const amount = Number(m[2]);
    if (!amount || amount <= 0) {
      bot.sendMessage(msg.chat.id, "Hamma sirrii galchaa, fakkeenya: /addcredit 8634576500 50").catch(() => {});
      return true;
    }

    if (typeof global.hbiAddCredit === "function") {
      try {
        global.hbiAddCredit(targetUserId, amount);
      } catch (e) {
        console.error("hbiAddCredit hook error:", e.message);
      }
    }

    bot.sendMessage(
      msg.chat.id,
      "Milkaa'eera! User ID " + targetUserId + " irratti credit " + amount + " dabarsameera."
    ).catch((err) => console.error("Admin reply error:", err.message));

    if (String(targetUserId) !== String(msg.chat.id)) {
      bot.sendMessage(
        targetUserId,
        "Kaffaltiin keessan mirkanaa'eera! Credit " + amount + " account keessan irratti dabarsameera."
      ).catch((err) => console.error("User notify error:", err.message));
    }

    return true;
  }

  bot.on("message", (msg) => {
    handleAddCreditText(msg);
  });
})();


(function setupHbiAdminCreditClean() {
  if (typeof bot === "undefined" || !bot) return;

  const DEFAULT_ADMINS = ["8634576500"];
  const processedMsgIds = new Set();

  function getAdminIds() {
    const envList = (process.env.ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return envList.length > 0 ? envList : DEFAULT_ADMINS;
  }

  function isAdminMsg(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id).trim() : "";
    if (!uid) return false;
    return getAdminIds().includes(uid);
  }

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    const key = (msg.chat && msg.chat.id ? msg.chat.id : "") + ":" + (msg.message_id || "");
    if (msg.message_id && processedMsgIds.has(key)) return;

    const m = msg.text.trim().match(/^\/?addcredit(?:@\w+)?\s+(\d+)\s+(\d+(?:\.\d+)?)$/i);
    if (!m) return;

    if (msg.message_id) {
      processedMsgIds.add(key);
      if (processedMsgIds.size > 500) {
        const first = processedMsgIds.values().next().value;
        processedMsgIds.delete(first);
      }
    }

    if (!isAdminMsg(msg)) {
      bot.sendMessage(msg.chat.id, "Command kun admin qofaaf heeyyamameera.").catch(() => {});
      return;
    }

    const targetUserId = m[1];
    const amount = Number(m[2]);
    if (!amount || amount <= 0) {
      bot.sendMessage(msg.chat.id, "Hamma sirrii galchaa, fakkeenya: /addcredit 8634576500 50").catch(() => {});
      return;
    }

    if (typeof global.hbiAddCredit === "function") {
      try {
        global.hbiAddCredit(targetUserId, amount);
      } catch (e) {
        console.error("hbiAddCredit hook error:", e.message);
      }
    }

    bot.sendMessage(
      msg.chat.id,
      "Milkaa'eera! User ID " + targetUserId + " irratti credit " + amount + " dabarsameera."
    ).catch((err) => console.error("Admin reply error:", err.message));

    if (String(targetUserId) !== String(msg.chat.id)) {
      bot.sendMessage(
        targetUserId,
        "Kaffaltiin keessan mirkanaa'eera! Credit " + amount + " account keessan irratti dabarsameera."
      ).catch((err) => console.error("User notify error:", err.message));
    }
  });
})();

// hbi-cartella-tiers
(function setupHbiCartellaTiers() {
  if (typeof bot === "undefined" || !bot) return;

  const TIERS = [10, 20, 50, 100];
  const userSelections = new Map();

  function parseStakeAndCartella(text) {
    if (!text || typeof text !== "string") return null;
    const cleaned = text.trim();

    // Fakkeenya: "Cartella abba 50" yookaan "abba 50" yookaan "Cartella 50 #12"
    const tierMatch = cleaned.match(/(?:cartellas+)?abbas+(10|20|50|100)(?:s*(?:#|no.?|cartella)?s*(d+))?/i);
    if (tierMatch) {
      return {
        stake: Number(tierMatch[1]),
        cartellaNo: tierMatch[2] ? Number(tierMatch[2]) : null
      };
    }
    return null;
  }

  global.hbiCartellaTiers = {
    tiers: TIERS,
    select: (userId, stake, cartellaNo) => {
      userSelections.set(String(userId), { stake, cartellaNo, updatedAt: Date.now() });
    },
    get: (userId) => userSelections.get(String(userId)) || null
  };

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    const parsed = parseStakeAndCartella(msg.text);
    if (!parsed) return;

    const uid = msg.from && msg.from.id ? String(msg.from.id) : String(msg.chat.id);
    const { stake, cartellaNo } = parsed;

    userSelections.set(uid, { stake, cartellaNo, updatedAt: Date.now() });

    if (typeof global.hbiDeductCredit === "function") {
      try {
        global.hbiDeductCredit(uid, stake);
      } catch (e) {
        console.error("hbiDeductCredit hook error:", e.message);
      }
    }

    const cartellaLabel = cartellaNo ? " (Cartella #" + cartellaNo + ")" : "";
    bot.sendMessage(
      msg.chat.id,
      "Cartella abba " + stake + cartellaLabel + " filatameera! Hamma taphaa: " + stake + "."
    ).catch((err) => console.error("Cartella reply error:", err.message));
  });
})();

// hbi-manual-deposit-only
(function enforceManualDeposit() {
  global.hbiRequireManualDeposit = true;
  global.hbiAutoDepositEnabled = false;
  if (typeof global.hbiOnDepositRequest !== "function") {
    global.hbiOnDepositRequest = function (req) {
      return {
        status: "pending",
        autoCredited: false,
        message: "Gaaffiin deposit keessanii galmaa'eera. Telebirr irratti erga mirkanaa'ee booda admin credit ni dabarsa."
      };
    };
  }
})();

// hbi-manual-deposit-withdraw-only
(function enforceManualDepositAndWithdraw() {
  global.hbiRequireManualDeposit = true;
  global.hbiAutoDepositEnabled = false;
  global.hbiRequireManualWithdraw = true;
  global.hbiAutoWithdrawEnabled = false;

  if (typeof global.hbiOnDepositRequest !== "function") {
    global.hbiOnDepositRequest = function () {
      return {
        status: "pending",
        autoCredited: false,
        message: "Gaaffiin deposit keessanii galmaa'eera. Telebirr irratti erga mirkanaa'ee booda admin credit ni dabarsa."
      };
    };
  }

  if (typeof global.hbiOnWithdrawRequest !== "function") {
    global.hbiOnWithdrawRequest = function () {
      return {
        status: "pending",
        autoWithdrawn: false,
        message: "Gaaffiin withdraw keessanii galmaa'eera. Admin erga mirkaneessee booda kaffaltiin ni raawwatama."
      };
    };
  }
})();

// hbi-admin-credit
(function setupHbiAdminCreditClean() {
  if (typeof bot === "undefined" || !bot) return;

  const DEFAULT_ADMINS = ["8634576500"];
  const processedMsgIds = new Set();

  function getAdminIds() {
    const envList = (process.env.ADMIN_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return envList.length > 0 ? envList : DEFAULT_ADMINS;
  }

  function isAdminMsg(msg) {
    const uid = msg && msg.from && msg.from.id ? String(msg.from.id).trim() : "";
    if (!uid) return false;
    return getAdminIds().includes(uid);
  }

  bot.on("message", (msg) => {
    if (!msg || typeof msg.text !== "string") return;
    const key = (msg.chat && msg.chat.id ? msg.chat.id : "") + ":" + (msg.message_id || "");
    if (msg.message_id && processedMsgIds.has(key)) return;

    const m = msg.text.trim().match(/^\/?addcredit(?:@\w+)?\s+(\d+)\s+(\d+(?:\.\d+)?)$/i);
    if (!m) return;

    if (msg.message_id) {
      processedMsgIds.add(key);
      if (processedMsgIds.size > 500) {
        const first = processedMsgIds.values().next().value;
        processedMsgIds.delete(first);
      }
    }

    if (!isAdminMsg(msg)) {
      bot.sendMessage(msg.chat.id, "Command kun admin qofaaf heeyyamameera.").catch(() => {});
      return;
    }

    const targetUserId = m[1];
    const amount = Number(m[2]);
    if (!amount || amount <= 0) {
      bot.sendMessage(msg.chat.id, "Hamma sirrii galchaa, fakkeenya: /addcredit 8634576500 50").catch(() => {});
      return;
    }

    if (typeof global.hbiAddCredit === "function") {
      try {
        global.hbiAddCredit(targetUserId, amount);
      } catch (e) {
        console.error("hbiAddCredit hook error:", e.message);
      }
    }

    bot.sendMessage(
      msg.chat.id,
      "Milkaa'eera! User ID " + targetUserId + " irratti credit " + amount + " dabarsameera."
    ).catch((err) => console.error("Admin reply error:", err.message));

    if (String(targetUserId) !== String(msg.chat.id)) {
      bot.sendMessage(
        targetUserId,
        "Kaffaltiin keessan mirkanaa'eera! Credit " + amount + " account keessan irratti dabarsameera."
      ).catch((err) => console.error("User notify error:", err.message));
    }
  });
})();
