const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

const marker = "// hbi-register-and-menu-setup";
const idx = code.indexOf(marker);
if (idx !== -1) {
  code = code.slice(0, idx).trimEnd();
}

code = code.replace(/[\r\n]+\}\);\s*$/, "\n");
fs.writeFileSync("bot.js", code + "\n", "utf8");
console.log("Cleaned bot.js successfully.");
