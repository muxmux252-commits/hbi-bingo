const fs = require("fs");

const files = fs.readdirSync(".").filter((f) =>
  /\.(js|html)$/i.test(f) &&
  !f.startsWith("fix") &&
  !f.startsWith("add_") &&
  !f.startsWith("set_") &&
  f !== "finish_bot.js"
);

const maleVoiceCode = `
// hbi-male-voice-caller
(function () {
  function pickMaleVoice(voices) {
    if (!Array.isArray(voices) || voices.length === 0) return null;
    const maleHints = [
      "male", "man", "david", "daniel", "mark", "alex", "thomas",
      "james", "arthur", "fred", "george", "paul", "ryan", "guy",
      "aaron", "jorge", "diego", "carlos", "en-gb", "en-us"
    ];

    for (const hint of maleHints) {
      const found = voices.find((v) =>
        ((v.name || "") + " " + (v.lang || "")).toLowerCase().includes(hint) &&
        !((v.name || "").toLowerCase().includes("female") ||
          (v.name || "").toLowerCase().includes("zira") ||
          (v.name || "").toLowerCase().includes("samantha") ||
          (v.name || "").toLowerCase().includes("victoria") ||
          (v.name || "").toLowerCase().includes("hazel"))
      );
      if (found) return found;
    }
    return voices[0] || null;
  }

  window.hbiSpeakMale = function (text) {
    const msgText = String(text || "").trim();
    if (!msgText) return;

    const exts = ["mp3", "ogg", "wav", "m4a"];
    const numMatch = msgText.match(/\\b([1-9]|[1-6][0-9]|7[0-5])\\b/);
    if (numMatch) {
      const n = numMatch[1];
      let idx = 0;
      const tryAudio = () => {
        if (idx >= exts.length) {
          speakBrowserMale(msgText);
          return;
        }
        const audio = new Audio("/audio/" + n + "." + exts[idx]);
        audio.play().catch(() => {
          idx++;
          tryAudio();
        });
      };
      tryAudio();
      return;
    }

    speakBrowserMale(msgText);
  };

  function speakBrowserMale(msgText) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msgText);
    utter.pitch = 0.78;
    utter.rate = 0.92;

    const voices = window.speechSynthesis.getVoices();
    const male = pickMaleVoice(voices);
    if (male) utter.voice = male;

    window.speechSynthesis.speak(utter);
  }

  if ("speechSynthesis" in window && typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
    window.speechSynthesis.onvoiceschanged = function () {
      window.speechSynthesis.getVoices();
    };
  }
})();
`;

for (const file of files) {
  let content = fs.readFileSync(file, "utf8");
  if (content.includes("hbi-male-voice-caller")) continue;

  if (file.endsWith(".html") && content.includes("</body>")) {
    content = content.replace("</body>", `<script>${maleVoiceCode}</script>\n</body>`);
    fs.writeFileSync(file, content, "utf8");
    console.log("Added male voice to HTML:", file);
  } else if (file.endsWith(".js") && /speechSynthesis/i.test(content)) {
    content = content + "\n" + maleVoiceCode;
    fs.writeFileSync(file, content, "utf8");
    console.log("Added male voice to JS:", file);
  }
}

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
