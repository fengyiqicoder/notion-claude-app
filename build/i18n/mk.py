import json,sys,pathlib
S=pathlib.Path(sys.argv[1]);d={}
for f in sorted((S/'i18n').glob('d*.tsv')):
    for ln in f.read_text().split('\n'):
        if '\t' in ln:
            k,v=ln.split('\t',1)
            k=' '.join(k.split()); 
            if k and v and k!=v: d[k]=v
pat=json.loads((S/'i18n/patterns.json').read_text()) if (S/'i18n/patterns.json').exists() else []
skip=(S/'i18n/skip.txt').read_text().strip() if (S/'i18n/skip.txt').exists() else ''
out={"dict":d,"patterns":pat,"skip":skip}
pathlib.Path('$STORE_REPO/data/i18n/alt-notion.json').write_text(json.dumps(out,ensure_ascii=False,indent=1))
print('dict',len(d),'patterns',len(pat))
