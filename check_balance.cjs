const fs = require("fs");
const s = fs.readFileSync("src/config/site.ts", "utf8");
const lines = s.split("\n");
let depth = 0;
let inStr = false;
let esc = false;
for (let li = 0; li < lines.length; li++) {
  const line = lines[li];
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (c === "\\") {
        esc = true;
      } else if (c === '"') {
        inStr = false;
      }
    } else {
      if (c === '"') {
        inStr = true;
      } else if (c === "{" || c === "(" || c === "[") {
        depth++;
      } else if (c === "}" || c === ")" || c === "]") {
        depth--;
      }
    }
  }
  if (depth < 0) {
    console.log("NEGATIVE at line", li + 1, JSON.stringify(line.slice(0, 60)));
    process.exit(1);
  }
  if (li + 1 >= 238 && li + 1 <= 350) {
    console.log(
      "L" +
        (li + 1).toString().padStart(3) +
        " depth=" +
        depth +
        " | " +
        line.trim().slice(0, 50),
    );
  }
}
console.log("FINAL depth", depth);
