"""Local reference/replica and unfolded layouts from the two manifests and browser captures."""
import argparse
import csv
import hashlib
from html import escape
import json
import os
import re
from pathlib import Path
from urllib.parse import quote, urlencode

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("kb", type=Path, help="r07 directory with manifest.csv and screens/")
parser.add_argument("before", type=Path, help="earlier Chromium SHOTS=1 output")
parser.add_argument("after", type=Path, help="current Chromium SHOTS=1 output")
parser.add_argument("--article", type=Path)
parser.add_argument("--wide", type=Path, help="WIDE_SHOTS=1 local tri-platform captures")
parser.add_argument("--d19", type=Path, help="optional HIMA-20261219 package with r03/r04 manifests")
args = parser.parse_args()
with (args.kb / "manifest.csv").open(encoding="utf-8-sig") as f:
    manifest = {r["id"]: r for r in csv.DictReader(f)}
origins = {}
if args.d19:
    for revision in ("r03", "r04"):
        with (args.d19 / revision / "manifest.csv").open(encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                code = "D19-" + row["id"]
                manifest[code] = row
                origins[code] = args.d19 / revision
ledger = json.loads((args.after / "chromium-ledger.json").read_text(encoding="utf-8"))
page = ["""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>鸿蒙智行 · 原版与折叠屏逐页核对</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{background:#eff2f6;margin:auto;max-width:1450px;font:15px system-ui;color:#192c43}
header{position:sticky;top:0;padding:16px;background:#eff2f6;z-index:2}
section{margin:0 12px 22px;padding:16px;background:white;border-radius:18px;scroll-margin-top:140px}
h3{margin:0 0 6px}p{margin:0 0 14px;color:#546980}label{margin:12px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}img{width:100%;display:block;margin-top:6px}
input[type=search]{margin:10px 0 0;padding:10px;width:36%;border:1px solid #becadc;border-radius:8px}
a{color:#1557b7;text-decoration:none}strong{color:#ad4600}small{color:#567}
html{scroll-padding-top:10px}body{background:#edf2f8}header{background:rgba(237,242,248,.96);border-bottom:1px solid #d5e0ed}
header button,header select{padding:7px 11px;background:white;color:#34506f;border:1px solid #cad8e8;border-radius:9px;font:inherit;margin:3px}
[aria-pressed=true]{color:white;background:#1558d8;border-color:#1558d8}
.grid{align-items:start} .grid img{border-radius:8px}
.grid a{font-weight:500;color:#385c86;font-size:14px}
.folded{grid-template-columns:minmax(0,1.2fr) minmax(0,1.08fr) minmax(0,1fr)}
body:not([data-wide]) .folded,body[data-wide] .original-grid{display:none}
h3 small{float:right;color:#1760ca}section{scroll-margin-top:165px}
header small{display:inline-block}header nav{margin-top:6px}
@media(max-width:690px){header{padding:9px}header small{display:none}header button,header select{font-size:12px}
body{font-size:13px}section{margin:5px 5px 16px;padding:10px}input[type=search]{width:45%}
.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.folded{grid-template-columns:1fr}h3 small{float:none}}
section details{margin:14px 0 2px}summary{cursor:pointer;color:#2d578b;font-size:14px}
.variants{grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));max-width:950px}
.extra{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.extra a{font-size:12px;border-radius:8px;padding:5px 10px;text-decoration:none;background:#eef4ff}
@media(max-width:690px){header label{display:inline-block;font-size:12px;margin:3px}header nav{display:flex;flex-wrap:wrap}section{scroll-margin-top:202px}}
</style>
<header><b>鸿蒙智行　/　逐页核对</b>　<small>点击图片查看大图。相邻状态不能替代缺失的真机截图。</small><br>
<input id="q" type="search" placeholder="搜索页面、状态、证据 ID 或入口">
<label><input type="checkbox" id="gap">仅缺当前态</label><label><input type="checkbox" id="newer">12 月 19 日</label><output id="count"></output>
<nav><button aria-pressed="true" id="sideBySide">真机和复刻</button>
<button id="wide" hidden aria-pressed="false">三端展开屏</button>
<select id="domain" aria-label="按业务筛选"><option value="">全部业务</option></select>
<small>真机参考为安卓截图。三端展开屏均为网页模拟。</small></nav></header>"""]


def picture(path, label):
    if not path:
        return '<strong>未找到对应截图</strong>'
    if not path.is_file():
        raise FileNotFoundError(path)
    href = quote(os.path.relpath(path, args.after))
    return f'<a href="{href}">{label}<img alt="{label}" loading="lazy" src="{href}"></a>'


def verified(code):
    if code not in manifest:
        return None
    path = origins.get(code, args.kb) / manifest[code]["file"]
    if hashlib.sha256(path.read_bytes()).hexdigest() != manifest[code]["sha256"]:
        raise ValueError("真机图与清单散列不符 " + code)
    return path


# These captures exercise a different vehicle on the same root. Don't create
# additional ledger keys, or match a service state against another vehicle.
vehicles = {"car-0": [(1, "M6"), (621, "M8 Ultra")], "service-0": [(45, "M6 · 维保提示")]}
for state in ledger:
    key = state["pageId"] + "-" + state["stateId"]
    evidence = state["evidenceId"] or ""
    ev = evidence.split("–")[0].split(" ")[0]
    ref = None
    if ev in manifest:
        ref = verified(ev)
    elif ev == "142":
        ref = Path("assets/original/142.jpg")
    elif ev == "DET-01_01_article":
        ref = args.article
    direct = state["observation"] == "截图观察" and ref is not None
    raw = key + "-raw.png"
    title = "　".join(state[k] for k in ["business", "title", "stateLabel"])
    info = " · ".join([state["entry"] or "入口待核", state["observation"], state["replica"]])
    params = {"page":state["domain"]}
    if state["domain"] == state["pageId"]:
        params["channel"] = state["stateId"]
    else:
        params.update(sample="comments" if state["stateId"] == "comments" else state["pageId"], stateId=state["stateId"])
    url = quote(os.path.relpath(Path("os7.html"),args.after)) + "?" + urlencode(params)
    page.extend([
        f'<section id="{escape(key)}" data-business="{escape(state["business"])}" data-gap="{int(not direct)}">',
        f'<h3>{escape(title)}　<a href="#{escape(key)}">{escape(key)}</a>　{escape(evidence)}　<a href="{escape(url)}" target="_blank"><small>在验收台操作 ↗</small></a></h3>',
        f'<p>{escape(info)}</p><div class="grid original-grid">',
        picture(ref, ("真机参考 " if direct else "仅相邻画面 ") + escape(ev)),
        picture(args.before / raw, "改前原版") if (args.before / raw).is_file() else '<strong>新增状态，无旧版画面</strong>',
        picture(args.after / raw, "改后原版"),
        picture(args.after / (key + "-target.png"), "改后鸿蒙直板模拟"),
        "</div>",
    ])
    extra = []
    for code in dict.fromkeys(re.findall(r'(?:D19-)?E[0-9]+', evidence)):
        if code == ev:
            continue
        path = verified(code)
        if path:
            extra.append(f'<a href="{quote(os.path.relpath(path,args.after))}" target="_blank">{code} ↗</a>')
    if extra:
        page.append('<div class="extra">其他证据 ' + ''.join(extra) + '</div>')
    if args.d19 and key in vehicles:
        cells = []
        for num,label in vehicles[key]:
            shot=args.after/f"chromium-d19-{num}.png"
            if shot.is_file():
                cells.extend([picture(verified(f'D19-E{num}'), f'{label} · 真机 D19-E{num}'),
                              picture(shot, f'{label} · 鸿蒙直板预览')])
        if cells:
            page.append('<details><summary>展开同页的其他车辆样本</summary><div class="grid variants">' + ''.join(cells) + '</div></details>')
    if args.wide:
        page.append('<div class="grid folded">')
        for model, label in [("xt","鸿蒙 · Mate XT 三屏"), ("duo","iOS · iPhone Duo 内屏"), ("fold7","Android · Fold7 内屏")]:
            page.append(picture(args.wide / f"{key}-wide-{model}.jpg", label))
        page.append("</div>")
    page.append("</section>")
page.append("""<script>
const q = document.querySelector('#q'), newer=document.querySelector('#newer'), gap = document.querySelector('#gap');
const domain=document.querySelector('#domain'), wide=document.querySelector('#wide'), standard=document.querySelector('#sideBySide');
wide.hidden=!document.querySelector('.folded');
for (const title of new Set([...document.querySelectorAll('section')].map(el=>el.dataset.business)))domain.add(new Option(title,title));
function mode(on){
  const h=document.querySelector('header').getBoundingClientRect().bottom;
  const anchor=[...document.querySelectorAll('section:not([hidden])')].find(el=>el.getBoundingClientRect().bottom>h+10);
  document.body.toggleAttribute('data-wide',on);
  standard.setAttribute('aria-pressed',String(!on));wide.setAttribute('aria-pressed',String(on));
  if(anchor)anchor.scrollIntoView({block:'start'});
}
wide.onclick=()=>mode(true);standard.onclick=()=>mode(false);
function update(){
  let n=0;
  for (const el of document.querySelectorAll('section')){
    el.hidden = (newer.checked && !el.textContent.includes('D19-E')) || (domain.value && domain.value!==el.dataset.business) || (gap.checked && el.dataset.gap==='0') || !el.textContent.toLowerCase().includes(q.value.toLowerCase().trim());
    if (!el.hidden) n++;
  }
  document.querySelector('#count').textContent = n+' 个状态';
}
q.oninput=gap.onchange=newer.onchange=domain.onchange=()=>{update();scrollTo(0,0);};update();
</script></html>""")
(args.after / "index.html").write_text("\n".join(page), encoding="utf-8")
print(len(ledger), "states", args.after / "index.html")
