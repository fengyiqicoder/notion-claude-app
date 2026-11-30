import re
tasks=open('features_tasks.md').read().replace('## Benchmark rules\n\n','')
tasks=re.sub(r'\*\*Split rule \(owner.*?\n\nDecisions:.*?\n','**Split rule (owner, final, 2026-11-30):** 100% of Notion\'s layout; "many users + frequent" controls run as code, everything else is carried out by AI behind the same control (quadrant method, below); cloud features get a local equivalent; only server/other-people features are NO (shown disabled with a reason); plus a first-level "Ask AI" chat button in the page top bar.\n\nImplementations: **CODE** hand-built · **AI** a prepared Ask AI request through the tools (one undo step, verified summary, honest failure) · **LOCAL** on-device equivalent in the same slot · **NO** shown disabled with a one-line reason.\n',tasks,flags=re.S)
tasks=re.sub(r'\bGUI\b','CODE',tasks)
inv=open('features_inv.md').read()
h=open('features_head.md').read()
mid='## Benchmark rules\n\n'+h[h.index('### Screen parity (Rule 2)'):h.index('## The formula:')]
mid=re.sub(r'\bGUI\b','CODE',mid)
t=open('features_table.md').read()
t=t.replace('## Features\n','## Features by area (summary)\n\nThe control inventory above is authoritative; this older table groups the same features by area with the tool ops for AI rows.\n')
t=re.sub(r'\| Local:',r'| LOCAL:',t);t=re.sub(r'\bGUI\b','CODE',t);t=t.replace('(Form: Local:','(Form: LOCAL:')
q={};impl={}
for l in inv.split('\n'):
  if l.startswith('| ') and not l.startswith('| Place') and not l.startswith('|---'):
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    q[c[5]]=q.get(c[5],0)+1
    k=re.split(r'[\s:·/(]',c[6].replace('**',''))[0] or c[6][:10]
    impl[k]=impl.get(k,0)+1
nb=sum(1 for l in (inv+t).split('\n') if l.startswith('| ') and 'not built' in l.lower())
cnt=f"## Counts\n\nControl inventory: {sum(q.values())} rows (some rows group several controls of the same kind).\n\n- By quadrant: **MF {q.get('MF',0)}**, **MO {q.get('MO',0)}**, **FF {q.get('FF',0)}**, **FO {q.get('FO',0)}**, other {q.get('—',0)} (the first-level chat button).\n- By implementation (first word): " + ", ".join(f"**{k} {v}**" for k,v in sorted(impl.items(),key=lambda x:-x[1]))+f".\n- Rows marked \"not built\": **{nb}**.\n- Every NO row needs a server or other people. CODE rows outside MF are either forced by the filter (pickers, display choices, typing, exact files) or were already hand-built (kept).\n"
open('$STORE_REPO/apps/alt-notion/FEATURES.md','w').write(tasks+inv+mid+t+cnt)
print(q,impl,'notbuilt',nb)
