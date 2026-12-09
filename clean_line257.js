const fs = require("fs");
let lines = fs.readFileSync("bot.js", "utf8").split("\n");

lines = lines.map((line) => {
  if (line.includes("Promise.resolve()")) {
    return "Promise.resolve().catch(() => {});";
  }
  return line;
});

fs.writeFileSync("bot.js", lines.join("\n"), "utf8");
console.log("Cleaned line 257 cleanly.");
