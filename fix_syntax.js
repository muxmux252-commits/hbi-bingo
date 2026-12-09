const fs = require("fs");
let code = fs.readFileSync("bot.js", "utf8");

code = code.replace(/await\s+Promise\.resolve\(\)\s*\)/g, "await Promise.resolve()");
code = code.replace(/Promise\.resolve\(\)\s*\)/g, "Promise.resolve()");

fs.writeFileSync("bot.js", code, "utf8");
console.log("Fixed syntax error in bot.js");
