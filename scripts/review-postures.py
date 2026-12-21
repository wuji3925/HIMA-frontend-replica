"""Build a local-first reference viewer. Never copy or serve phone captures.
The manifests, app ledger, stills, motion frames and image measurements must
agree on the exact page, state and posture. Run after both browsers finish.
"""
import argparse
import csv
import hashlib
import json
import os
import re
import shutil
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote
from PIL import Image
from contact_postures import build_examples, build_catalog

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('archive', type=Path, help='parent of before, after and optional webkit directories')
parser.add_argument('results', type=Path, help='app-review with Chromium SHOTS=1')
parser.add_argument('--packages', type=Path, help='local folder containing HIMA-20261215 and HIMA-20261219')
parser.add_argument('--article', type=Path, help='local DET-01_01_article.png')
parser.add_argument('--examples',action='store_true',help='write selected web-only comparisons under docs/fold')
parser.add_argument('--baseline', default='dc74c2b')
parser.add_argument('--draft', action='store_true', help='allow missing reference and raw snapshots while capturing')
args=parser.parse_args()
dest=args.archive.resolve()
results=args.results.resolve()

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def relative(path):
    return quote(os.path.relpath(path,dest),safe="/")

def require(ok,message):
    if not ok:
        raise ValueError(str(message))

def verify_image(path,ratio=None):
    with Image.open(path) as im:
        w,h=im.size
        require(w>64 and h>64 and (ratio is None or abs((w/h)/ratio-1)<.012),
                (path,w,h,ratio))
        im.verify()

reference={}
if args.packages:
    for tag,directory in [('', 'HIMA-20261215/r07'),('D19-','HIMA-20261219/r03'),('D19-','HIMA-20261219/r04')]:
        folder=args.packages/directory
        with (folder/'manifest.csv').open(encoding='utf-8-sig') as f:
            for item in csv.DictReader(f):
                code=tag+item['id']
                path=folder/item['file']
                require(code not in reference or reference[code][1]==item['sha256'],code+' conflicting manifests')
                reference[code]=(path,item['sha256'])
for n in ('142','143'):
    reference[n]=(Path('assets/original')/(n+'.jpg'),None)
if args.article:
    reference['DET-01_01_article']=(args.article,None)
verified={}
def link(code):
    if code not in reference:
        return None
    if code not in verified:
        file,digest=reference[code]
        if digest:
            require(digest==hashlib.sha256(file.read_bytes()).hexdigest(),str(file)+' does not match manifest')
        verify_image(file)
        verified[code]=relative(file)
    return verified[code]

current=read(dest/'after/cases.json')
before=read(dest/'before/cases.json')
devices=current['profiles']
# Embed a small table for offline use. The dimensions must match the
# capture; the source of the gutter & column math stays in layout-rules.
metrics=json.loads(subprocess.run(['node',str(Path(__file__).with_name('posture-metrics.cjs'))],
                   input=json.dumps(devices),text=True,check=True,capture_output=True).stdout)
require(devices==before['profiles'],'preset dimensions differ')
states=current['ledger']
old={s['key']:s['route'] for s in before['ledger']}
new={s['key']:s['route'] for s in states}
require(len(new)==len(states) and all(new.get(k)==v for k,v in old.items()),
        'baseline state removed or route changed')
for state in states:
    state['added']=state['key'] not in old
ledger={r['pageId']+'-'+r['stateId']:r for r in read(results/'chromium-ledger.json')}
require(set(ledger)==set(r['key'] for r in states),'ledger changed after collection')
counts=Counter()
runs=['before','after']
for extra in ('webkit','rotated','dark'):
    index=dest/extra/'cases.json'
    if not index.exists():continue
    meta=read(index)
    require([i['key'] for i in meta['ledger']]==[i['key'] for i in states],extra+' ledger')
    if args.draft and not all((dest/extra/r['key']/'checks.json').exists() for r in states):
        continue
    require(len(meta['profiles'])==len(devices),extra+' missing devices')
    for c,original in zip(meta['profiles'],devices):
        expected=(original['width'],original['height'])
        if extra=='rotated':expected=expected[::-1]
        require(c['id']==original['id'] and (c['width'],c['height'])==expected,extra+' presets')
    runs.append(extra)
# A vehicle selection is a data variant of car-0, not another page.
# Reuse exactly the same measurement, image and evidence checks for each.
def measure_state(state,folder,raw):
    key=state['key']
    state['stats']={}
    state['refs']={}
    for code in dict.fromkeys(re.findall(r'(?:D19-)?E\d+|DET-01_01_article|(?<![\w-])14[23]\b',state['evidence'] or '')):
        target=link(code)
        if target:state['refs'][code]=target
    if state['observation']=='截图观察' and args.packages and not args.draft:
        require(state['refs'] and (state['evidence'] or '').startswith(next(iter(state['refs']))),
                key+' lacks its primary reference')
    if not args.draft or raw.exists():
        verify_image(raw)
        state['raw']=relative(raw)
        counts['raw']+=1
    for run in runs:
        if state['added'] and run=='before':continue
        base=folder/run/key
        if args.draft and not (base/'checks.json').is_file():continue
        info=read(base/'checks.json')
        state['stats'][run]={}
        require(set(info)==set(c['id'] for c in devices), (run,key,'missing posture'))
        for c in devices:
            target=base/(c['id']+'.jpg')
            ratio=c['width']/c['height']
            verify_image(target,1/ratio if run=='rotated' else ratio)
            stats=info[c['id']]
            require(not stats['invalid'],(target,'decode failure'))
            if run!='before':
                require(not stats['warnings'],(target,stats['warnings']))
            counts[run]+=1
            # Each image needs the window actually used in that run. The
            # rotated and WebKit tracks may differ even on the same device.
            # Exclude images wholly outside the viewport (inactive channels).
            width,height=(c['height'],c['width']) if run=='rotated' else (c['width'],c['height'])
            # A neighbouring slide may start inside the outer page margin.
            # Apply the same minimum to the intersection as to the source
            # box. Do not paint an orange label on a 12-unit clipped sliver.
            imgs=[r[1:] for r in stats['rows'] if len(r) in (9,10,11) and (len(r)==9 or r[9][3]>0)
                  and min(r[1]+r[3],width)-max(r[1],0)>=50
                  and min(r[2]+r[4],height)-max(r[2],0)>=38]
            if run!='before' and not args.draft:
                for item in imgs:
                    # A limitation of the original image is distinct from a
                    # treatment applied to the sample in the dark theme.
                    if len(item)>9:
                        note=item[9]
                        source=(key=='series-default' and item[4]=='type5.webp' and
                                isinstance(note,str) and re.fullmatch(
                                    r'E1908 原图下沿已截到 G9 前轮，须换完整车图(?: · 仅样图 · .+)?', note))
                        require(source or (isinstance(note,str) and note.startswith('仅样图 · ')),
                                (target,item,'unknown source or sample note'))
                    require(len(item[8]) in (6,11) and all(n>0 for n in item[8][:2])
                            and all(0<=n<=100 for n in item[8][2:]),(target,item,'image bounds'))
                    view=item[8]
                    nav=view[6] if len(view)==11 else 0
                    require(abs(view[3]-view[4]-nav-view[5])<.16 and
                            (len(view)==11 or not view[4]),(target,item,'overlap'))
                    if len(view)==11:
                        require(view[7]+view[9]<=100.11 and view[8]+view[10]<=100.11,
                                (target,item,'overlap outside image'))
            measured=[stats['content'],stats.get('pageColumns'),imgs]
            if run!='before':
                caption=stats.get('component')
                insets=stats.get('inset')
                if not args.draft:
                    require(caption and stats.get('pageColumns') and insets and len(insets)==4,
                            (target,'missing layout or insets'))
                    require(all(isinstance(n,(float,int)) and n>=0 for n in insets)
                            and stats['content']<=width,(target,'invalid content measurement'))
                metric=c['id']+('R' if run=='rotated' else '')+'/'+str(stats['content'])
                g=metrics.get(metric)
                if not args.draft:
                    require(g and g['window']==[width,height] and g['columns']==stats['pageColumns'],
                            (target,'rule drift',metric))
                    x,y,w,h=g['bounds']
                    require([y,width-w-x,height-h-y,g['insets'][3]]==insets,
                            (target,'avoidance does not match the capture',metric,insets))
                measured.extend([caption,metric])
            state['stats'][run][c['id']]=measured

garage=dest/'vehicles'
cars={}
default=None
if garage.is_dir() and not args.draft:
    for sample in ('m6','ultra'):
        folder=garage/sample
        phase=read(folder/'after/cases.json')
        if default is None:default=phase['defaultCar']
        require(default==phase['defaultCar'] and default['vehicle']=='max','default car changed')
        car=next(s for s in phase['ledger'] if s['key']=='car-0')
        car.update(added=False,observation=ledger['car-0']['observation'],gaps=ledger['car-0']['gaps'])
        require(car['route']==new['car-0']+'&vehicle='+sample,(sample,'vehicle route'))
        for run in runs:
            meta=read(folder/run/'cases.json')
            require(meta['profiles']==read(dest/run/'cases.json')['profiles'],(sample,run,'presets'))
            row=next(s for s in meta['ledger'] if s['key']=='car-0')
            require(row['route']==car['route'] and row['role']==car['role'],(sample,run,'vehicle changed'))
        measure_state(car,folder,folder/'after/car-0-raw.png')
        cars[sample]=car
for state in states:
    key=state['key']
    row=ledger[key]
    require(state['evidence']==row['evidenceId'],key+' evidence mismatch')
    state['observation']=row['observation']
    state['gaps']=row['gaps']
    if key=='car-0' and default:
        state.update(role=default['role'],evidence=default['evidence'],route=state['route']+'&vehicle=max')
    measure_state(state,dest,results/(key+'-raw.png'))

samples_by_path=read(Path(__file__).with_name('fold-samples.json'))
def steps_for(model):
    path=samples_by_path.get(model,samples_by_path['pair'])
    return ['closed',*[str(n) for n in path['forward']],'open',
            *['back'+str(n) for n in path['reverse']],'returned']


def verify_wings(frame):
    if frame.get('variant')!='tri':return
    step=frame['step'].removeprefix('back')
    if not step.isdigit():return
    left=int(frame['left'])
    right=int(frame['right'])
    require(0<=left<=1000 and 0<=right<=1000 and (left==0 or right==1000),
            (frame['title'],'hinges moved out of order'))
    require((step=='0')==(right==0) and (step=='100')==(left==1000),
            (frame['title'],'missing motion'))
    if step=='52':
        require(left==0 and right==1000,(frame['title'],'incorrect hinge handoff'))


film_variants=('xt','x5','xmax','xmaxP','purax','tri','duo','fold7')
films={}
film_routes={}
for engine in ('chromium','webkit'):
    folder=dest/'after/motion'/engine
    index=folder/'frames.json'
    if args.draft and not index.exists():continue
    groups=defaultdict(lambda:defaultdict(list))
    for frame in read(index):
        variant=frame.get('variant',frame['model'])
        require(frame['key'] in ledger,frame['key'])
        step=frame['step'].removeprefix('back')
        if step.isdigit() and not args.draft:
            verify_wings(frame)
            expected=int(step)*(2 if variant=='xt' else 1)
            require(int(frame['value'])==expected,(engine,frame['title'],'slider mismatch',frame['value'],expected))
        path=folder/(frame['title']+'.jpg')
        verify_image(path)
        initial=film_routes.setdefault(frame['name'],frame['route'])
        require(initial==frame['route'],(engine,variant,frame['name'],'motion parameters changed'))
        series=groups[frame['name']][variant]
        series.append([frame['step'],frame['value'],frame['pose'],frame['key'],frame['title']])
        counts['motion-'+engine]+=1
    for scene,models in groups.items():
        if not args.draft:
            require(set(models)==set(film_variants),scene)
        for model,frames in models.items():
            require(len({f[0] for f in frames})==len(frames),(scene,model,'duplicate'))
            expected=steps_for(model)
            require([f[0] for f in frames]==expected,(scene,model,'film sequence'))
            start=frames[0][2]
            end=frames[expected.index('open')][2]
            require(len({f[3] for f in frames})==1 and start==frames[-1][2] and start!=end,
                    (scene,model,'route or pose changed'))
    if not args.draft:
        # Checking model equality between engines alone misses states omitted
        # in both. A scene must identify the same unique record in all variants.
        seen=[]
        for scene,models in groups.items():
            keys={row[3] for frames in models.values() for row in frames}
            require(len(keys)==1,(scene,'inconsistent page identity'))
            seen.extend(keys)
        require(len(seen)==len(ledger) and set(seen)==set(ledger),
                (engine,'incomplete motion coverage',sorted(set(ledger)-set(seen))))
        require(counts['motion-'+engine]==len(ledger)*sum(len(steps_for(v)) for v in film_variants),(engine,'frame count'))
    else:
        # During an in-progress sweep, expose complete model groups only.
        groups={k:v for k,v in groups.items() if len(v)==8}
    if groups:films[engine]=groups
if len(films)==2 and not args.draft:
    require(films['chromium'].keys()==films['webkit'].keys(),'mismatched film scene lists')
    for key,models in films['chromium'].items():
        for model,frames in models.items():
            require([(f[0],f[2],f[3]) for f in frames]==[(f[0],f[2],f[3]) for f in films['webkit'][key][model]],
                    (key,model,'film mismatch'))
# Vehicle variants share the frame order, model names and file stems.
# A stale or missing frame would otherwise silently display the wrong car.
if cars:
    require(film_routes.get('car')=='page=car&vehicle=max','Re-shoot car motion with the default M8')
    for engine,group in films.items():
        expected={f[4]:(m,f[:4]) for m,series in group['car'].items() for f in series}
        for sample in cars:
            folder=garage/sample/'after/motion'/engine
            found=set()
            for f in read(folder/'frames.json'):
                verify_wings(f)
                name=f['title']
                require(name not in found and expected.get(name)==(f['variant'],[f[x] for x in ('step','value','pose','key')])
                        and f['route']=='page=car&vehicle='+sample,(sample,engine,name,'wrong sample or step'))
                verify_image(folder/(name+'.jpg'))
                found.add(name)
            require(found==set(expected),(sample,engine,'incomplete vehicle film'))
            counts['extra-motion-'+engine]+=len(found)
data=dict(profiles=devices,metrics=metrics,ledger=states,vehicles=cars,runs=runs,films=films,filmRoutes=film_routes,counts=counts,
          contact=(dest/'contact/index.html').is_file(),
          handoff=not args.draft and (dest/'handoff-all-verified.json').is_file(),
          baseline=args.baseline,draft=args.draft,hashes=sum(reference[c][1] is not None for c in verified))
page=Path(__file__).with_name('posture-view.html.in').read_text('utf-8')
(doc:=dest/'index.html').write_text(page.replace('__REVIEW_DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')),encoding='utf-8')
print(doc)
print(counts, 'states',len(states), 'local references',len(verified),'manifest SHA256',data['hashes'])

# Portable handoffs reuse this viewer, limited to the measured Chromium
# track. Project only the whitelisted fields. No pointer to a reference file,
# device original, raw snapshot or other run leaves the local viewer.
if not args.draft:
    for folder in ('handoff','handoff-all'):
        complete=dest/(folder+'-verified.json')
        if not complete.is_file():
            continue
        pack=read(complete)
        require(pack['profiles']==[c['id'] for c in devices],(folder,'wrong presets'))
        included=[]
        for key in pack['keys']:
            source=next(r for r in states if r['key']==key)
            item={k:source[k] for k in ('n','key','title','state','entry','route','observation','domain','evidence')}
            item['stats']={'after':source['stats']['after']}
            included.append(item)
            for c in devices:
                for ext in ('md','json','jpg'):
                    require((dest/folder/key/(c['id']+'.'+ext)).is_file(),(folder,key,c['id'],ext))
        require(len(included)*len(devices)==pack['count'],(folder,'incomplete'))
        if folder=='handoff-all':
            require(len(included)==len(states),(folder,'incomplete state ledger'))
        keys={st[4] for row in included for st in row['stats']['after'].values()}
        offline=dict(profiles=devices,metrics={k:metrics[k] for k in sorted(keys)},ledger=included,
                     runs=['after'],films={},pack=True,live='https://wuji3925.github.io/HIMA-frontend-replica/')
        text=json.dumps(offline,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
        require(not any(p in text for p in ('/Users/','file:','localhost:','127.0.0.1','QA-')),(folder,'non-portable source'))
        (dest/folder/'index.html').write_text(page.replace('__REVIEW_DATA__',text),encoding='utf-8')
        print(folder,len(included),'states',pack['count'],'filesets')

# Never upload the local index. It contains relative pointers into the
# knowledge base. Rebuild the public subset with an explicit field and page
# allowlist, and copy only checked screenshots from the web workbench.
if args.examples:
    require(not args.draft,'examples require a complete non-draft archive')
    require(set(cars)=={'m6','ultra'},'examples require CAR_SAMPLE=m6 and CAR_SAMPLE=ultra captures')
    examples=json.loads(Path(__file__).with_name('fold-highlights.json').read_text(encoding='utf-8'))
    stops={model:steps_for(model) for model in film_variants}
    samples=devices
    chosen=[]
    subset={}
    paths=[]
    def public_state(row,prefix,finding):
        clean={k:row[k] for k in ('n','key','title','state','entry','route','observation','domain','evidence','role') if k in row}
        clean['finding']=finding
        clean['stats']={run:{c['id']:row['stats'][run][c['id']] for c in samples} for run in ('before','after')}
        for run in clean['stats']:
            paths.extend(prefix/run/row['key']/(c['id']+'.jpg') for c in samples)
        return clean
    for key,finding in examples.items():
        row=next(s for s in states if s['key']==key)
        chosen.append(public_state(row,Path(),finding))
        scene=next(k for k,views in films['chromium'].items() if views['xt'][0][3]==key)
        subset[scene]={}
        for model,steps in stops.items():
            segment=[f for f in films['chromium'][scene][model] if f[0] in steps]
            require([f[0] for f in segment]==steps,(model,key))
            subset[scene][model]=segment
            for frame in segment:
                require(frame[4]==model+'-'+scene+'-'+frame[0],frame)
                paths.append(Path('after/motion/chromium')/(frame[4]+'.jpg'))
    extra={}
    for sample,car in cars.items():
        prefix=Path('vehicles')/sample
        extra[sample]=public_state(car,prefix,examples['car-0'])
        for frames in subset['car'].values():
            paths.extend(prefix/'after/motion/chromium'/(f[4]+'.jpg') for f in frames)
    templates={st[4]:metrics[st[4]] for r in [*chosen,*extra.values()] for st in r['stats']['after'].values()}
    payload=dict(profiles=samples,metrics=templates,ledger=chosen,vehicles=extra,runs=['before','after'],films={'chromium':subset},
                 filmRoutes={k:film_routes[k] for k in subset},baseline=args.baseline,examples=True,contact=True)
    serial=json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    require(not re.search(r'(/Users/|file:|\.\./|manifest.csv|"raw":|"refs":|HIMA-2026)',serial),'local evidence in public sample')
    base=Path(__file__).resolve().parents[1]/'docs/fold'
    for path in paths:
        require(path.suffix=='.jpg' and re.fullmatch(r'[a-zA-Z0-9/_-]+\.jpg',str(path)) and
                (dest/path).resolve().is_relative_to(dest) and (base/path).resolve().is_relative_to(base),
                ('not a web screenshot',path))
        (base/path).parent.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(dest/path,base/path)
    overview = build_examples(base,samples,chosen,extra)
    overview |= build_catalog(dest,base,samples,states)
    (base/'index.html').write_text(page.replace('__REVIEW_DATA__',serial),encoding='utf-8')
    require({p.relative_to(base) for p in base.rglob('*') if p.is_file() and p.name!='.DS_Store'}==set(paths)|overview|{Path('index.html')},
            'unexpected files in docs/fold, review them before publishing')
    print('Web examples',len(chosen),'states,',len(samples),'presets,',len(paths),'web jpgs')
