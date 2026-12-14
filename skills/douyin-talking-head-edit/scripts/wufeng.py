#!/usr/bin/env python3
"""无锋口播。分镜、源文件与导出视频分层核验，缺少实看证据不能交片。"""
from __future__ import annotations
import argparse, collections, hashlib, json, math, os, re, statistics, subprocess, sys, tempfile
from pathlib import Path
import verify_hard_gates as gates

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LIB = gates.DEFAULT_READY_INDEX.parent
DOCS = ('local-preferences','full-film-direction','editing-example','local-effect-library','local-rendering','talking-head-acceptance')
SHAPES = {'half','room','cutout','outline','circle','bubble','rect','off'}
EMPTY = {'待定','待补','待核','未确认','否','pending','false','todo','tbd','n/a','-'}
def meaningful(v):
    return isinstance(v,str) and len(v.strip()) >= 2 and v.strip().lower() not in EMPTY

def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for buf in iter(lambda:f.read(1024*1024),b''): h.update(buf)
    return h.hexdigest()

def inside(root, name):
    f=(root/name).resolve()
    f.relative_to(root.resolve())
    return f

def index():
    return {r['name']:r for r in load(LIB/'remotion_ready_index.json')['ready_components']}

def read_all():
    errors=[]
    for file in [ROOT/'SKILL.md']+[ROOT/'references'/(s+'.md') for s in DOCS]+[ROOT/'immutable_iron_rules.json']:
        txt=file.read_text()
        print('\n##',file.relative_to(ROOT),sha(file)[:12],flush=True)
        print(txt,flush=True)
        if not txt.strip(): errors.append(file.name)
    for f in ['taxonomy.json','catalog.json']:
        if not load(LIB/f): errors.append(f)
    by=index()
    families=collections.Counter(c['family'] for c in by.values())
    for key in ('video_shotcraft','orencut'):
        if not families[key]: errors.append(key)
    for name,r in by.items():
        if not inside(LIB,r['code_rel_path']).is_file(): errors.append(name)
    master=Path.home()/'Documents/GitHub/wufeng-motion-library/remotion_ready_index.json'
    same=sha(master)==sha(LIB/'remotion_ready_index.json') if master.exists() else None
    diff=[]; audio_diff=None
    if master.exists():
        main=load(master)
        all_master={r['name']:r for r in main['ready_components']}
        for k in set(all_master)|set(by):
            if k not in by or k not in all_master:
                diff.append(k);continue
            a=inside(master.parent,all_master[k]['code_rel_path']); b=inside(LIB,by[k]['code_rel_path'])
            if not a.is_file() or not b.is_file() or sha(a)!=sha(b):diff.append(k)
        audio_diff=main.get('bgm_pool')!=load(LIB/'remotion_ready_index.json').get('bgm_pool')
    print(json.dumps(dict(library=str(LIB),components=len(by),families=families,master_index_equal=same,
                          code_differences=sorted(diff),bgm_index_diff=audio_diff,missing=errors),ensure_ascii=False))
    if errors: raise ValueError('规则或库不完整，须核对缺项')
    if diff: print('动效源文件与主库不同，请先比较实际所用组件。')
    if audio_diff: print('配乐索引有差异，优先核对本期指定音轨和实际混音文件。')

def audit_plan(d,root):
    errors,stats=gates.check_shot_plan(d,root)
    flow=d.get('workflow') or {}
    kind=flow.get('kind')
    if kind not in ('sample','full'): errors.append('workflow.kind 应明确 sample 或 full')
    for key in ['listened','reference','cover','storyboard']+(['sample','publication'] if kind=='full' else []):
        if not meaningful(flow.get(key)): errors.append('缺少真实依据 workflow.'+key)
    for sh in d['shots']:
        total=sum(max(0,b-a) for a,b in sh.get('transitions',[]))
        if total>=sh['f1']-sh['f0'] or any(a<sh['f0'] or b>sh['f1'] or a>=b or b-a>30 for a,b in sh.get('transitions',[])):
            errors.append('转场越界、超时或覆盖整镜，核对 F%d'%sh['f0'])
    if d.get('cover_frames',6)!=6 and not meaningful(flow.get('cover_exception')): errors.append('非标准封面需要本期授权')
    if d.get('tail_frames',0)!=12 and not meaningful(flow.get('tail_exception')): errors.append('非标准尾停需要本期授权')
    if flow.get('top',136)!=136 and not meaningful(flow.get('top_reason')): errors.append('个别期章节条位置需要说明')
    if kind=='sample' and not 600<=d.get('total_frames',0)<=750 and not meaningful(flow.get('duration_reason')):
        errors.append('试剪长度偏离默认值，请核对用户指定范围')
    kinds=set()
    for i,shot in enumerate(d['shots'],1):
        for k in ('say','goal','evidence','effect','presenter','bridge','sound','mobile'):
            if not meaningful(shot.get(k)): errors.append('第%d镜分镜缺 %s'%(i,k))
        mode=shot.get('mode')
        if mode not in SHAPES: errors.append('第%d镜缺真人模式'%i)
        if mode=='off' and not meaningful(shot.get('off_quote')): errors.append('第%d镜真人退场缺少用户原话'%i)
        if mode!='off': kinds.add(mode)
        if not isinstance(shot.get('transitions',[]),list):errors.append('转场须按帧区间列出')
        if shot.get('role')=='B-roll' and not shot.get('sources'): errors.append('实证镜头缺真实来源')
        if shot['role'] in ('B-roll','motion') and mode in ('half','room') and not meaningful(shot.get('space_reason')):
            errors.append('第%d镜展示时保留大人物须说明如何让位'%i)
        for s in shot.get('sources') or []:
            file=inside(root,s['path'])
            if not file.is_file() or s.get('sha256')!=sha(file): errors.append('第%d镜脱敏实物与来源指纹不符'%i)
    if len(d['shots'])>1 and kinds and kinds<={'cutout'} and not meaningful(flow.get('single_reason')):
        errors.append('多场景全用无框抠像，需复核是否随内容选形态')
    reg=index()
    for st in d.get('stages',[]):
        name=st.get('component','')
        r=reg.get(name)
        if not r or r['family']!=st.get('family'): errors.append('未匹配动效库 '+name)
        if st.get('origin') not in ('direct','adapted') or not meaningful(st.get('why')):
            errors.append('舞台缺来源或选用理由 '+name)
        if st.get('origin')=='adapted' and not meaningful(st.get('changes')):errors.append('改编未说明 '+name)
    for i,ch in enumerate(d.get('chapters',[])):
        prev=d['chapters'][i-1]['f1'] if i else d.get('cover_frames',6)
        if ch['f0']!=prev or ch['f1']<=ch['f0']:errors.append('章节存在空隙、重叠或倒序')
    if d.get('chapters') and d['chapters'][-1]['f1'] not in (d['total_frames'],d['total_frames']-d.get('tail_frames',0)):
        errors.append('末章未覆盖到结尾')
    if not d.get('chapters') or not d.get('stages'):errors.append('分镜缺章节或舞台安排')
    if flow.get('kind') in ('full','sample'):
        candidate=sum(sh['f1']-sh['f0']-sum(b-a for a,b in sh.get('transitions',[])) for sh in d['shots'] if sh.get('mode')=='room' and sh.get('role')=='A-roll')
        minimum=.28 if kind=='full' else .10
        if candidate < minimum*(d['total_frames']-d.get('cover_frames',6)-d.get('tail_frames',0)):
            errors.append('实景主讲镜头规划不足，不能以抠像或小窗计入')
    return errors,stats

def root_source(ep):return ep/'remotion/src/scenes/EpisodeMain.tsx'

def check_tree(txt,bar,flow,body=True):
    errs=[]
    # 前置静态预警。仅用于规定的主入口，真正出镜由实片测量。
    clean=re.sub(r'/\*.*?\*/|^\s*//[^\n]*','',txt,flags=re.S|re.M)
    speaker=flow.get('speaker_tag','Speaker')
    if not re.fullmatch('[A-Z][A-Za-z0-9_]*',speaker): errs.append('无效人物层名称')
    if body and not re.search(r'<'+re.escape(speaker)+r'\b',clean): errs.append('缺真人渲染入口 '+speaker)
    if not re.search(r'<ChapterProgressBar\b',clean):errs.append('缺章节条渲染入口')
    if not re.search(r'<CleanCaptions\b',clean):errs.append('缺字幕渲染入口')
    bar=bar.split("pointerEvents",1)[0]
    if not re.search(r"backgroundColor:\s*['\"]transparent['\"]",bar) or re.search(r'(?:backdropFilter|WebkitBackdropFilter)\s*:',bar):
        errs.append('章节条容器不透明或带背景模糊')
    if re.search(r'(?i)\b(background|backgroundImage|boxShadow|filter)\s*:',bar):errs.append('章节条容器存在额外背景或滤镜')
    if not re.search(r'\btop:\s*'+str(flow.get('top',136))+r'\s*[,}]',bar):errs.append('章节条和本期高度不一致')
    return errs

def provenance(ep,d,code):
    errors=[]; findings={}
    lib=ep/'remotion/src/lib'; reg=index()
    for stage in d.get('stages',[]):
        name=stage['component']
        if name not in reg:errors.append('未注册 '+name);continue
        rel=reg[name]['code_rel_path']
        original=inside(LIB,rel)
        actual=inside(lib,Path(rel).relative_to('components'))
        if not actual.is_file():
            errors.append('工程没有对应组件 '+name);continue
        kind='direct' if sha(original)==sha(actual) else 'adapted'
        findings[name]=kind
        if stage.get('origin',kind)!=kind:errors.append('动效声明与文件不符 '+name)
        if not re.search(r"['\"]\.\./lib/"+re.escape(str(actual.relative_to(lib).with_suffix('')))+r"(?:\.tsx)?['\"]",code):
            errors.append('核实组件是否从指定路径导入 '+name)
    return errors,findings

def audit_source(ep,d):
    src=root_source(ep)
    txt=src.read_text()
    bar=(ep/'remotion/src/components/ChapterProgressBar.tsx').read_text()
    flow=d.get('workflow',{})
    errors=check_tree(txt,bar,flow,any(s.get('mode')!='off' for s in d['shots']))
    geo=ep/'remotion/src/layout.json'
    if not geo.is_file() or not re.search(r"['\"]\.\./layout\.json['\"]",txt):
        errors.append('缺主场景共用的 layout.json，不能仅在检验后补写坐标')
    elif len(load(geo))!=d['total_frames']-d.get('cover_frames',6)-d.get('tail_frames',0):
        errors.append('人物布局帧数与正文不符')
    if d.get('cover_frames',6) and 'cover_selected.jpg' not in txt:errors.append('未从批准封面文件入画')
    e,origins=provenance(ep,d,txt)
    errors+=e
    events=load(ep/'animation_events.json')['events']
    def sig(ev): return [(x['frame'],x['sfx'],x.get('semitone',0),x.get('gain_db')) for x in ev if x.get('sfx')]
    if sig(events)!=sig(d['sfx_events']):errors.append('混音事件与画面事件并非同一时间表')
    cover=ep/'remotion/public/cover_selected.jpg'
    if d.get('cover_frames',6) and (not cover.is_file() or flow.get('cover_sha256')!=sha(cover)):errors.append('封面与批准版本不一致或缺少指纹')
    errors+=gates.check_tsx_source(src)
    edl=ep/'edl.json'
    if not edl.is_file(): errors.append('缺剪辑时间线 edl.json')
    else:
        ed=load(edl)
        if ed.get('total_out_frames',d['total_frames'])!=d['total_frames']: errors.append('EDL 帧数不一致')
        if ed.get('chapters') and ed['chapters']!=d['chapters']: errors.append('EDL 章节不一致')
        for s in ed.get('segments',[]):
            if s['outEnd']-s['outStart']!=s['srcEnd']-s['srcStart']: errors.append('核对源帧时长与剪口')
        segments=ed.get('segments',[])
        timeline=[f for seg in segments for f in range(seg['outStart'],seg['outEnd'])]
        if timeline!=list(range(d.get('cover_frames',6),d['total_frames']-d.get('tail_frames',0))):errors.append('EDL 与正文起止或顺序不一致')
        mapping=ep/'remotion/src/frameMap.json'
        if mapping.is_file():
            if [x.get('src') for x in load(mapping)]!=[f for seg in segments for f in range(seg['srcStart'],seg['srcEnd'])]:
                errors.append('真人源帧表与 EDL 不符')
    return errors,origins

def run_json(argv):
    p=subprocess.run(argv,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    try: result=json.loads(p.stdout)
    except ValueError as ex: raise RuntimeError(Path(str(argv[1])).name+' 执行失败，请单独检查依赖或输入') from ex
    if p.returncode and result.get('ok'):raise RuntimeError('外部校验返回非零状态')
    return result

def traditional(ep,video=None,still=None):
    cmd=[sys.executable,HERE/'verify_hard_gates.py','--check-docs','--manifest',ep/'storyboard_manifest.json',
         '--tsx',root_source(ep),'--edl',ep/'edl.json','--matting-dir',ep/'assets/matting']
    if video:
        cmd+=['--video',video,'--stills-dir',still,'--check-center','--audio-metrics',ep/'audio/audio_metrics.json',
              '--audio-tracks']+[ep/'audio'/a for a in ('tracks/voice_norm.wav','tracks/bgm_ducked.wav','tracks/sfx_mix.wav','mix_final.wav')]
        for f in cmd:
            if isinstance(f,Path) and not f.exists(): raise ValueError('缺必要文件 '+f.name)
    return run_json(cmd)

def valid_box(b):
    return isinstance(b,list) and len(b)==4 and all(isinstance(v,(float,int)) and math.isfinite(v) for v in b) and min(b[2:])>0

def overlap(a,b):
    return gates.rect_overlap_area(a,b)>0

def frame_checks(rows,d,layout=None,strict=False):
    body=d.get('cover_frames',6)
    end=d['total_frames']-d.get('tail_frames',0)
    err=[]; warnings=[]; bad=collections.defaultdict(list)
    if len(rows)!=d['total_frames']:err.append('实片与分镜帧数不一致')
    if not rows or len(rows)<=body: return ['缺正文帧'],[],{}
    if layout is not None and len(layout)!=end-body: err.append('逐帧布局与正文不等长')
    shots={n:s for s in d['shots'] for n in range(s['f0'],s['f1'])}
    edgestart=d.get('workflow',{}).get('top',136)
    def flag(tag,n): bad[tag].append(n)
    observed=0;expected=0;room=0;small=0
    for n,r in enumerate(rows):
        if r['n']!=n or abs(r['pts']-n/30)>.018:flag('时间戳异常',n)
        if r['qr']:flag('二维码',n)
        if n<body:continue
        if r['line']<300 or r['bright']<80:flag('进度条或章节字可能缺失',n)
        if n>=end:continue
        sh=shots.get(n,{})
        j=n-body
        geo=layout[j] if layout and j<len(layout) else {}
        mode=sh.get('mode')
        if mode=='off' and meaningful(sh.get('off_quote')): continue
        expected+=1
        faces=r['faces']
        if not faces:
            flag('真人缺失或未识别',n)
            continue
        # Guard against another face inside a screenshot being substituted for the speaker.
        box=geo.get('person')
        if strict and (type(geo.get('caption')) is not bool or not isinstance(geo.get('avoid'),list)):flag('逐帧保护数据类型不符',n)
        if strict and not valid_box(box):flag('缺少逐帧人物范围',n)
        if valid_box(box):
            x,y,w,h=box
            faces=[f for f in faces if x<=f[0]<=x+w and y<=f[1]<=y+h]
            if not faces:flag('人脸不在人物范围',n);continue
        else:box=None
        cx,cy,fw,fh=max(faces,key=lambda f:f[2])
        observed+=1
        facebox=[cx-fw*.5,cy-fh*.5,fw,fh]
        if cy-fh*.5<135 or cy+fh*.5>1115 or (cy+fh*.5>520 and cx+fw*.5>870):
            flag('脸部侵入平台区域',n)
        if geo.get('transition') is True:
            if not any(a<=n<b and 0<b-a<=30 for a,b in sh.get('transitions',[])):
                flag('未列出的转场',n)
        elif mode in ('circle','bubble','rect','outline') or (sh.get('role') in ('motion','B-roll') and mode not in ('room','half') and n>=sh['f0']+5 and n<sh['f1']-5):
            small+=1
            if .30*1080<cx<.70*1080 and 270<cy<1120:flag('展示时人物仍占中央',n)
            if fw>1080*.20 or fw<52:flag('展示时人脸异常大或小',n)
            if box and mode in ('circle','bubble','rect') and not .145<=box[2]/1080<=.205 and not meaningful(sh.get('space_reason')):
                flag('小窗偏离参考且无理由',n)
        if sh.get('role')=='A-roll' and mode=='room' and fw>=180 and not geo.get('transition'):room+=1
        if box and mode not in ('room','half') and not geo.get('transition'):
            x,y,w,h=box
            if x<0 or y<135 or x+w>1080 or y+h>1115 or (y+h>520 and x+w>870):flag('人物外框越界',n)
            if cy+.30*fh>y+h:flag('嘴部可能被裁',n)
        protected=facebox if mode in ('room','half') or not box else box
        reserved=[[48,edgestart,984,38]]
        if geo.get('caption',True):reserved.append([48,1098,984,76])
        if strict and ('avoid' not in geo or 'caption' not in geo):flag('缺避让区或字幕状态',n)
        if strict and sh.get('role') in ('B-roll','motion') and not geo.get('avoid') and not geo.get('transition'):
            flag('缺主展示避让区',n)
        for b in reserved+geo.get('avoid',[]):
            if not valid_box(b):flag('无效避让区',n)
            elif overlap(protected,b):flag('人物遮挡关键区域',n)
    # Geometric checks cannot prove natural background. Independently review the corresponding footage.
    if strict:
        required=.28 if d.get('workflow',{}).get('kind')=='full' else .10
        if room<required*(end-body):err.append('实景主讲候选帧不足，不能把小窗或无框人像充当实景')
    med=round(statistics.median(r['delta'] for r in rows[body:]),2)
    if med < -1.8:warnings.append('章节条区域持续偏暗，需逐段查底板或源画面明暗')
    for tag,ns in bad.items():
        err.append('%s，%d 帧，首处 F%d（%.2fs）'%(tag,len(ns),ns[0],ns[0]/30))
    return err,warnings,dict(total=len(rows),face_frames=observed,expected_faces=expected,small_frames=small,
        room_candidates=room if strict else None,band_delta=med)

def frame_image(path,n=0):
    vf='select=eq(n\\,%d),scale=108:144,format=gray'%n
    return subprocess.check_output(['ffmpeg','-v','error','-i',path,'-vf',vf,'-frames:v','1','-f','rawvideo','-'])

def inspect_media(ep,d,video,temp,strict,top=None):
    flow=d.get('workflow',{})
    if top is None: top=flow.get('top',136)
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
        'stream=codec_type,codec_name,width,height,duration,avg_frame_rate,start_time','-of','json',video]))['streams']
    v=next(z for z in meta if z['codec_type']=='video')
    if (v['width'],v['height'])!=(1080,1440): raise ValueError('画幅不是 1080×1440')
    err=[];pending=[]
    audio=next((z for z in meta if z['codec_type']=='audio'),{})
    if v['codec_name'] not in ('h264','hevc') or audio.get('codec_name')!='aac':err.append('编码格式不符合交付要求')
    if not audio or abs(float(audio['duration'])-float(v['duration']))>=.08:err.append('音画时长不同步')
    if v['avg_frame_rate']!='30/1':err.append('非 30fps')
    binary=temp/'wfscan'
    subprocess.run(['swiftc','-O',HERE/'wufeng_frames.swift','-o',binary],check=True,stderr=subprocess.PIPE)
    result=subprocess.check_output([binary,video,str(top)],text=True)
    rows=[json.loads(r) for r in result.splitlines()]
    path=ep/'remotion/src/layout.json'
    layout=load(path) if path.is_file() else None
    if strict and layout is None:err.append('缺实际渲染共用的 layout.json')
    if layout is None:pending.append('未提供逐帧布局，无法核对外框和全部动态遮挡')
    e,w,stats=frame_checks(rows,d,layout,strict)
    err+=e;pending+=w
    if d.get('cover_frames',6)==6:
        cover=frame_image(ep/'remotion/public/cover_selected.jpg')
        if len(cover)!=108*144:raise ValueError('封面无法解码')
        for n in range(6):
            f=frame_image(video,n)
            if len(f)!=len(cover) or sum(abs(a-b)for a,b in zip(cover,f))/len(cover)>5:err.append('封面帧不符 F%d'%n)
        first=frame_image(video,6)
        if not first or sum(abs(a-b) for a,b in zip(cover,first))/len(cover)<3:err.append('第 7 帧未进入正文')
    with video.open('rb') as f:
        software=False;last=b''
        for chunk in iter(lambda:f.read(1024*1024),b''):
            data=last+chunk
            if b'x264 - core' in data or b'x265 (build' in data:software=True;break
            last=data[-32:]
    if software:
        (err if strict else pending).append('检测到软件编码标记，核对 VideoToolbox 封装')
    if strict:
        measured=gates.measure_ffmpeg_loudnorm(video)
        stats['aac']=measured
        if not -20.0<=float(measured['lufs'])<=-18.0 or float(measured['tp_dbtp'])>-1:err.append('导出文件的实际音频未达响度或峰值标准')
    stats.update(video_sha256=sha(video),progress_top=top)
    return err,pending,stats

def video_review(ep,d,video,temp,checks):
    errors=[]
    res=run_json([sys.executable,HERE/'verify_animation_events.py',ep/'animation_events.json'])
    if not res['ok']:errors.append('音画事件检查未通过')
    allchecks=load(checks)
    if not allchecks or not any(c['expected'].strip() for c in allchecks):
        raise ValueError('缺非空字幕抽查')
    if not any(not c['expected'].strip() for c in allchecks):errors.append('缺停顿清屏检查')
    for shot in d['shots']:
        if not any(shot['f0']<=round(c['t_sec']*30)<shot['f1'] and c['expected'].strip() for c in allchecks) and not meaningful(shot.get('silent_reason')):
            errors.append('字幕抽查未覆盖 F%d'%shot['f0'])
    for c in allchecks:
        if not 0<=c['t_sec']<d['total_frames']/30:errors.append('字幕抽查时间越界')
        if len(re.findall('[一-鿿]',c['expected']))>16:errors.append('字幕超过 16 个汉字')
    ocr=run_json([sys.executable,HERE/'verify_burned_captions.py','--video',video,'--checks-json',checks])
    if not ocr.get('ok'):errors.append('实片字幕 OCR 不一致，核对原声')
    still=temp/'stills';still.mkdir()
    frames=sorted({(s['f0']+s['f1']-1)//2 for s in d['shots']})
    sel='select='+ '+'.join('eq(n\\,%d)'%f for f in frames)
    subprocess.run(['ffmpeg','-v','error','-i',video,'-vf',sel,'-fps_mode','vfr','-q:v','2',still/'%06d.jpg'],check=True)
    if len(list(still.glob('*.jpg')))!=len(frames):errors.append('实片逐镜抽查帧不全')
    result=traditional(ep,video,still)
    errors+=result.get('errors',[])
    if not result.get('ok') and not errors:errors.append('旧技术检查失败')
    return errors,result.get('warnings',[]),dict(ocr=ocr.get('passed'),stills=frames,technical=result.get('ok'))

def binding(ep,d,video_hash):
    """Tie review to a particular final edit, not to the project name."""
    files=[ep/x for x in ('edl.json','storyboard_manifest.json','animation_events.json')]
    files+=list((ep/'remotion/src').rglob('*.tsx'))+list((ep/'remotion/src').rglob('*.json'))
    files+=list((ep/'remotion/src').rglob('*.ts'))
    files+=list((ROOT/'references').glob('*.md'))+[ROOT/'SKILL.md',LIB/'remotion_ready_index.json']
    h=hashlib.sha256(video_hash.encode())
    for f in sorted(files): h.update(f.name.encode());h.update(sha(f).encode())
    return h.hexdigest()

def check_review(note,token,kind):
    problems=[]
    if note.get('binding')!=token:problems.append('审片依据与当前版本未绑定或已过期')
    for key in ('director','audience','technical','privacy','evidence','sync','hardware','independent_listen'):
        if not meaningful(note.get(key)):problems.append('待实核 '+key)
    if note.get('listen_result')!='GO':problems.append('独立听审未确认 GO')
    if kind=='full' and not meaningful(note.get('merge')):problems.append('待核全片衔接与版本')
    return problems

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['read','plan','source','inspect','finish'])
    parser.add_argument('--episode',type=Path,default=Path.cwd())
    parser.add_argument('--video',type=Path)
    parser.add_argument('--checks',type=Path,help='字幕与停顿抽查 JSON')
    parser.add_argument('--review',help='实看复核结果 JSON，- 从 stdin 读取')
    parser.add_argument('--top',type=int,help='仅供旧片 inspect，实际章节条上沿')
    a=parser.parse_args()
    if a.action=='read':read_all();return 0
    ep=a.episode.resolve()
    d=load(ep/'storyboard_manifest.json')
    errors=[]; pending=[]; details={}
    if a.action!='inspect':
        errors,details['plan']=audit_plan(d,ep)
    if a.action=='plan':
        e,w,r=gates.check_manifest(ep/'storyboard_manifest.json',None,None)
        errors+=e;pending+=w
        details['planned_families']=r.get('family_count')
    if a.action in ('source','finish'):
        e,details['origins']=audit_source(ep,d);errors+=e
        if a.action=='source':
            old=traditional(ep)
            errors+=old['errors'];pending+=old['warnings']
    if a.action in ('inspect','finish'):
        if not a.video:parser.error('需要实际视频 --video')
        video=a.video.resolve()
        if a.action=='finish' and (a.top is not None or not a.checks):parser.error('finish 需要 --checks，位置取本期 workflow')
        with tempfile.TemporaryDirectory(prefix='wufeng-') as td:
            tmp=Path(td)
            e,w,stats=inspect_media(ep,d,video,tmp,a.action=='finish',a.top)
            errors+=e;pending+=w;details['decoded']=stats
            if a.action=='finish':
                e,w,details['reviewed']=video_review(ep,d,video,tmp,a.checks)
                errors+=e;pending+=w
                token=binding(ep,d,stats['video_sha256'])
                details['binding']=token
                review=(json.load(sys.stdin) if a.review=='-' else load(Path(a.review))) if a.review else {}
                if review.get('binding')==token and meaningful(review.get('bar_comparison')):
                    findings=[m for m in pending if m.startswith('章节条区域持续偏暗')]
                    if findings:
                        details['reviewed_bar_warning']=findings
                        pending=[m for m in pending if m not in findings]
                pending+=check_review(review,token,d.get('workflow',{}).get('kind'))
            else:pending.append('inspect 仅诊断，无权批准交片')
    errors=list(dict.fromkeys(errors)); pending=list(dict.fromkeys(pending))
    ready=a.action=='finish' and not errors and not pending
    result=dict(scope=a.action,ok=not errors and not pending,delivery_approved=ready,errors=errors,pending=pending,details=details)
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return 1 if errors else 2 if pending else 0

if __name__=='__main__':
    try:sys.exit(main())
    except (ValueError,KeyError,TypeError,AttributeError,IndexError,StopIteration,OSError,RuntimeError,subprocess.CalledProcessError) as exc:
        print(json.dumps({'ok':False,'delivery_approved':False,'error':type(exc).__name__,'detail':str(exc)[:240]},ensure_ascii=False))
        sys.exit(1)
