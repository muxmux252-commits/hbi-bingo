const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8").trimEnd();
if (!code.endsWith("});")) {
  code = code + "\n});";
}
fs.writeFileSync("bot.js", code + "\n", "utf8");
console.log("Closed bot.js cleanly.");
