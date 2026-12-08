// 生成「角色 + 主题名」封面（preview.png = 发布包与面板卡片上的那张）。
//
// 用法：node tools/preview-cover.mjs [输出路径] [角色高] [标题字号] [右侧出血]
//   默认写 shots/preview-cover.png；确认要换封面时再显式指定 preview.png。
//
// 口径与 rakugaki / kanso / jikasei 一致：1440×810 CSS @ DPR 2 = 2880×1620。
// 配色全部取自本仓 src/index.css 的 :root（纸 / 墨 / 标记笔三色 / 笔记本线），
// 字体用 public/fonts 里随包分发的那几份（Shantell Sans + Caveat），不依赖访客机器。
// 角色图 preview-src/mascot.png 由 tools/mascot-cutout.py 从原图抠出。
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const OUT = process.argv[2] || 'shots/preview-cover.png'
const W = 1440, H = 810, DPR = 2
const MASCOT = 'preview-src/mascot.png'
const FONTS = {
  display: 'public/fonts/shantell-sans-latin-700-normal.woff2',
  text: 'public/fonts/shantell-sans-latin-500-normal.woff2',
  note: 'public/fonts/caveat-latin-500-normal.woff2',
}

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => existsSync(p)) || 'chrome'

if (!existsSync(MASCOT)) throw new Error(`缺少 ${MASCOT}（角色图）`)

const GEO = {
  ch: Number(process.argv[3] || 700),      // 角色 CSS 高
  h1: Number(process.argv[4] || 116),      // 标题字号
  right: Number(process.argv[5] || -22),   // 右侧出血
  bottom: -52,
}

const uri = (f, mime) => `data:${mime};base64,${readFileSync(f).toString('base64')}`

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
@font-face{font-family:"Shantell Sans";font-weight:700;src:url(${uri(FONTS.display, 'font/woff2')}) format("woff2")}
@font-face{font-family:"Shantell Sans";font-weight:500;src:url(${uri(FONTS.text, 'font/woff2')}) format("woff2")}
@font-face{font-family:"Caveat";font-weight:500;src:url(${uri(FONTS.note, 'font/woff2')}) format("woff2")}
:root{--paper:#fffef5;--paper-2:#f6f4e6;--ink:#2c2c2c;--ink-2:#4b4842;--ink-3:#807b70;
  --red:#ff6b6b;--red-ink:#d94f45;--teal:#4ecdc4;--yellow:#ffd93d;
  --squiggle:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='10' viewBox='0 0 240 10'%3E%3Cpath d='M0 5 C 40 1, 80 9, 120 5 S 200 9, 240 5' fill='none' stroke='%232c2c2c' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E")}
*{box-sizing:border-box;margin:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;color:var(--ink);
  background-color:var(--paper);
  background-image:
    linear-gradient(90deg,transparent 178px,rgba(255,107,107,.42) 178px,rgba(255,107,107,.42) 180px,transparent 180px),
    repeating-linear-gradient(180deg,transparent 0 53px,rgba(151,189,224,.34) 53px 54px);
  font-family:"Shantell Sans","Kaiti SC","KaiTi","STKaiti","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
body{position:relative}
.tape{position:absolute;left:-46px;top:-18px;width:218px;height:56px;background:rgba(255,217,61,.55);
  transform:rotate(-8deg);box-shadow:0 2px 7px rgba(44,44,44,.08)}
.copy{position:absolute;left:204px;top:50%;transform:translateY(-50%);width:660px}
.kicker{font-size:18px;font-weight:500;letter-spacing:.24em;color:var(--ink-3);text-transform:uppercase}
h1{font-size:${GEO.h1}px;font-weight:700;line-height:.98;letter-spacing:-.024em;margin-top:${Math.round(GEO.h1 * 0.18)}px;white-space:nowrap}
h1 .re{color:var(--red-ink);margin-left:26px;position:relative;display:inline-block;transform:rotate(-2deg)}
h1 .re:after{content:"";position:absolute;left:2px;right:-4px;bottom:-14px;height:10px;background-color:var(--red);
  -webkit-mask-image:var(--squiggle);mask-image:var(--squiggle);-webkit-mask-repeat:repeat-x;mask-repeat:repeat-x;
  -webkit-mask-size:180px 10px;mask-size:180px 10px;opacity:.75}
.sub{font-size:33px;color:var(--ink-2);margin-top:${Math.round(33 * 1.5)}px;letter-spacing:.01em;line-height:1.35}
.rule{height:10px;margin:${Math.round(33 * 0.95)}px 0 0;width:${Math.round(GEO.h1 * 1.65)}px;background-color:var(--ink);
  -webkit-mask-image:var(--squiggle);mask-image:var(--squiggle);-webkit-mask-repeat:repeat-x;mask-repeat:repeat-x;
  -webkit-mask-size:240px 10px;mask-size:240px 10px;opacity:.55}
.feats{font-size:25px;line-height:1.9;color:var(--ink-2);margin-top:${Math.round(33 * 0.55)}px}
.feats b{font-weight:500;background:linear-gradient(transparent 58%,rgba(255,217,61,.55) 58%)}
.star{position:absolute;left:744px;top:128px;width:60px;height:60px;transform:rotate(12deg)}
.note{position:absolute;left:204px;bottom:52px;font-family:"Caveat","Kaiti SC",cursive;font-size:34px;color:var(--ink-3);
  transform:rotate(-2deg)}
.mascot{position:absolute;right:${GEO.right}px;bottom:${GEO.bottom}px;height:${GEO.ch}px;
  filter:drop-shadow(0 20px 34px rgba(44,44,44,.14))}
</style></head><body>
<img class="mascot" src="${uri(MASCOT, 'image/png')}">
<div class="tape"></div>
<div class="copy">
  <div class="kicker">Monitor Theme</div>
  <h1>rakugaki<span class="re">re</span></h1>
  <div class="sub">手绘涂鸦本の极简探针（Monitor）主题</div>
  <div class="rule"></div>
  <div class="feats"><b>虚线手绘边框 · 胶带与歪头卡片</b><br><b>笔记本明暗双色 · 标签备注</b></div>
</div>
<svg class="star" viewBox="0 0 48 48" fill="none"><path d="M24 5 L29.6 18.2 L43.5 19.6 L33 28.9 L36.2 42.6 L24 35.2 L11.6 42.8 L15 29 L4.6 19.4 L18.4 18.2 Z"
  stroke="#d94f45" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/></svg>
<div class="note">a notebook for your probes</div>
</body></html>`

const dir = mkdtempSync(join(tmpdir(), 'rk-re-cover-'))
const page = join(dir, 'cover.html')
;(await import('node:fs')).writeFileSync(page, html)
mkdirSync(dirname(resolve(OUT)), { recursive: true })
execFileSync(CHROME, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  `--force-device-scale-factor=${DPR}`, `--window-size=${W},${H}`,
  `--user-data-dir=${join(dir, 'prof')}`, `--screenshot=${resolve(OUT)}`, `file:///${page}`,
], { stdio: 'pipe' })

const buf = readFileSync(OUT)
const size = `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`
if (size !== `${W * DPR}x${H * DPR}`) throw new Error(`输出尺寸 ${size}，应为 ${W * DPR}x${H * DPR}`)
if (buf.length < 20000) throw new Error(`输出只有 ${buf.length} 字节，像是空白页`)
console.log(`${OUT}  ${size}  ${(buf.length / 1024).toFixed(0)}KB`)
