import pathlib,subprocess,sys,re
S=pathlib.Path(__file__).parent/'src'
OUT=pathlib.Path('$STORE_REPO/apps/alt-notion/index.html')
head=(S/'00-head.html').read_text()
js=''.join((S/f).read_text()+'\n' for f in sorted(p.name for p in S.glob('*.js')))
assert '</script' not in js.lower()
(S.parent/'all.js').write_text(js)
r=subprocess.run(['node','--check',str(S.parent/'all.js')],capture_output=True,text=True)
if r.returncode: print(r.stderr[:3000]); sys.exit(1)
OUT.write_text(head+'<script>\n'+js+'</script>\n')
print('built',OUT.stat().st_size)
if '--no-i18n' not in sys.argv:
    r=subprocess.run(['python3','$STORE_REPO/data/i18n/apply.py','alt-notion'],capture_output=True,text=True)
    print(r.stdout.strip(),r.stderr.strip()[:500])
    # maintainer steps (BENCHMARK_GUIDE "After every build"): dock icon art + install prompt
    for cmd in (['python3','$STORE_REPO/data/icons/apply_dock_icons.py','alt-notion'],['python3','$STORE_REPO/data/apply_install_prompt.py','alt-notion']):
        r=subprocess.run(cmd,capture_output=True,text=True);print(r.stdout.strip(),r.stderr.strip()[:300])
app=OUT.read_text()
stub='''<script>
window.__saved=[];window.__testSave=(n,b)=>{window.__saved.push({name:n,blob:b})};
window.__stubCfg={tools:true,desktop:false};
window.claude={use:async n=>{
 if(n==="sample"){const f=async(p,o)=>{if(window.__sample)return window.__sample(p,o||{});const t="Stub answer.";o&&o.onText&&o.onText({text:t,delta:t});return {text:t,truncated:false}};
   f.json=async(p,o)=>{if(window.__sampleJson)return window.__sampleJson(p,o||{});return {}};f.limits=async()=>window.__stubCfg.tools?{maxPromptBytes:262144,tools:{maxCount:8}}:{maxPromptBytes:262144};return window.__noSample?null:f}
 if(n==="desktop"&&window.__stubCfg.desktop){return {tray:{},fs:{},app:{dock:{setIcon:u=>{window.__dock=u}}},window:{setOptions:async o=>{window.__winOpts=o}},install:{state:async()=>"installed",request:async()=>"installed"}}}
 return null}};
</script>'''
wrap='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{margin:0}</style></head><body>'
(S.parent/'test.html').write_text(wrap+stub+app+'</body></html>')
(S.parent/'plain.html').write_text(wrap+app+'</body></html>')
