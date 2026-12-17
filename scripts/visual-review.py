"""Build a local-only four-column review from browser captures and the r07 manifest."""
import argparse
import csv
import hashlib
from html import escape
import json
import os
from pathlib import Path
from urllib.parse import quote

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("kb", type=Path, help="r07 directory with manifest.csv and screens/")
parser.add_argument("before", type=Path, help="earlier Chromium SHOTS=1 output")
parser.add_argument("after", type=Path, help="current Chromium SHOTS=1 output")
parser.add_argument("--article", type=Path)
args = parser.parse_args()
with (args.kb / "manifest.csv").open(encoding="utf-8-sig") as f:
    manifest = {r["id"]: r for r in csv.DictReader(f)}
ledger = json.loads((args.after / "chromium-ledger.json").read_text(encoding="utf-8"))
page = ["""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>鸿蒙智行 · 四栏逐页核对</title>
<style>
*{box-sizing:border-box}body{background:#eff2f6;margin:auto;max-width:1450px;font:15px system-ui;color:#192c43}
header{position:sticky;top:0;padding:16px;background:#eff2f6;z-index:2}
section{margin:0 12px 22px;padding:16px;background:white;border-radius:18px;scroll-margin-top:140px}
h3{margin:0 0 6px}p{margin:0 0 14px;color:#546980}label{margin:12px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}img{width:100%;display:block;margin-top:6px}
input[type=search]{margin:10px 0 0;padding:10px;width:36%;border:1px solid #becadc;border-radius:8px}
a{color:#1557b7;text-decoration:none}strong{color:#ad4600}small{color:#567}
</style>
<header><b>鸿蒙智行　/　逐页核对</b>　<small>点击图片查看大图。相邻状态不能替代缺失的真机截图。</small><br>
<input id="q" type="search" placeholder="搜索页面、状态、证据 ID 或入口">
<label><input type="checkbox" id="gap">仅缺当前态</label><output id="count"></output></header>"""]


def picture(path, label):
    if not path:
        return '<strong>未找到对应截图</strong>'
    if not path.is_file():
        raise FileNotFoundError(path)
    href = quote(os.path.relpath(path, args.after))
    return f'<a href="{href}">{label}<img alt="{label}" loading="lazy" src="{href}"></a>'


for state in ledger:
    key = state["pageId"] + "-" + state["stateId"]
    evidence = state["evidenceId"] or ""
    ev = evidence.split("–")[0].split(" ")[0]
    ref = None
    if ev in manifest:
        ref = args.kb / manifest[ev]["file"]
        if hashlib.sha256(ref.read_bytes()).hexdigest() != manifest[ev]["sha256"]:
            raise ValueError("真机图与清单散列不符 " + ev)
    elif ev == "142":
        ref = Path("assets/original/142.jpg")
    elif ev == "DET-01_01_article":
        ref = args.article
    direct = state["observation"] == "截图观察" and ref is not None
    raw = key + "-raw.png"
    title = "　".join(state[k] for k in ["business", "title", "stateLabel"])
    info = " · ".join([state["entry"] or "入口待核", state["observation"], state["replica"]])
    page.extend([
        f'<section id="{escape(key)}" data-gap="{int(not direct)}">',
        f'<h3>{escape(title)}　<a href="#{escape(key)}">{escape(key)}</a>　{escape(evidence)}</h3>',
        f'<p>{escape(info)}</p><div class="grid">',
        picture(ref, ("真机参考 " if direct else "仅相邻画面 ") + escape(ev)),
        picture(args.before / raw, "改前原版"),
        picture(args.after / raw, "改后原版"),
        picture(args.after / (key + "-target.png"), "改后鸿蒙直板模拟"),
        "</div></section>",
    ])
page.append("""<script>
const q = document.querySelector('#q'), gap = document.querySelector('#gap');
function update(){
  let n=0;
  for (const el of document.querySelectorAll('section')){
    el.hidden = (gap.checked && el.dataset.gap==='0') || !el.textContent.toLowerCase().includes(q.value.toLowerCase().trim());
    if (!el.hidden) n++;
  }
  document.querySelector('#count').textContent = n+' 个状态';
}
q.oninput=gap.onchange=update;update();
</script></html>""")
(args.after / "index.html").write_text("\n".join(page), encoding="utf-8")
print(len(ledger), "states", args.after / "index.html")
