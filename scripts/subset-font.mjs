// 构建时自动切字体子集：扫描 config.json 和源码里用到的字，
// 从完整字体切出 public/fonts/huakang.woff2。改文案不用再手动切。
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync} from "fs";
import { join, dirname} from "path";
import { fileURLToPath} from "url";
import subsetFont from "subset-font";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC_FONT = join(root, "assets/fonts/huakang-full.woff2");
const OUT_FONT = join(root, "public/fonts/huakang.woff2");

// 保底集：ASCII 可见字符 + 常用中文标点和符号
const BASE =
"!\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~" +
"·、，。！？：；「」『』（）《》〈〉—…‘’“”～﹏×÷°℃¥$€£¢%‰§№☆★○●◎◇◆□■△▲▽▼→←↑↓↔↕♠♥♣♦♪♫♬✓✔✕✖✗✘❤" +
"年月日时分秒星期天一二三四五六七八九十百千万亿点第上下左右前后里外中大小多少长短高低新旧好坏真假对错来去上下";

function collectFromConfig() {
const chars = new Set();
const walk = (v) => {
if (typeof v === "string") {
for (const ch of v) chars.add(ch);
} else if (Array.isArray(v)) {
v.forEach(walk);
} else if (v && typeof v === "object") {
Object.values(v).forEach(walk);
}
};
walk(JSON.parse(readFileSync(join(root, "src/config/config.json"), "utf-8")));
return chars;
}

function collectFromSource() {
const chars = new Set();
const walkDir = (dir) => {
for (const name of readdirSync(dir)) {
const p = join(dir, name);
if (statSync(p).isDirectory()) {
walkDir(p);
} else if (/\.(ts|tsx|css)$/.test(name)) {
const text = readFileSync(p, "utf-8")
.replace(/\/\*[\s\S]*?\*\//g, "")
.replace(/(?<!:)\/\/[^\n]*/g, "");
for (const ch of text) {
// 收所有非 ASCII 字符，覆盖写死的 UI 文案和颜文字
if (ch.codePointAt(0) > 0x7f) chars.add(ch);
}
}
}
};
walkDir(join(root, "src"));
return chars;
}

export async function subsetHuakang() {
const chars = new Set([...BASE]);
for (const ch of collectFromConfig()) chars.add(ch);
for (const ch of collectFromSource()) chars.add(ch);
const text = [...chars].sort().join("");
const input = readFileSync(SRC_FONT);
const output = await subsetFont(input, text, { targetFormat: "woff2"});
mkdirSync(dirname(OUT_FONT), { recursive: true });
writeFileSync(OUT_FONT, output);
console.log(
`[subset-font] ${chars.size} chars -> public/fonts/huakang.woff2 (${output.length} bytes)`
);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
subsetHuakang().catch((err) => {
console.error("[subset-font] failed:", err);
process.exit(1);
});
}
