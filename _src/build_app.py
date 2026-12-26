"""Builds /app from _src/app. Run: python3 _src/build_app.py . [path to DecaStep-iOS]  (the second only when texts change)"""
import json,re,sys,os,shutil,glob
H=os.path.dirname(os.path.abspath(__file__))+'/app/'; O=sys.argv[1]+'/app/'; os.makedirs(O+'lang',exist_ok=True)
for f in ('index.html','app.css','ui.js','core.js','quick.js','cloud.js','config.js','demo.js','i18n.js'): shutil.copy(H+f,O+f)
src=open(H+'ui.js',encoding='utf-8').read()+open(H+'demo.js',encoding='utf-8').read(); S=r'"((?:[^"\\]|\\.)*)"'
keys=set(re.findall(r'\bT\('+S,src))|{x for m in re.findall(r'\bF\((?:[^"()]*\?\s*)?'+S+r'(?:\s*:\s*'+S+')?',src) for x in m if x}|set(re.findall(r'data-t="([^"]*)"',open(H+'index.html',encoding='utf-8').read()))
keys|=set(re.findall(r'R\("\w+", "\w+", '+S,src))|{'Familie','Carieră','Sănătate','Bani','Compară cele trei palete','Verifică contrastul pe mobil','Exportă logo-ul în SVG și PNG'}
ex=json.load(open(H+'texts.json',encoding='utf-8')); LS=("en","de","fr","es","ru")
if len(sys.argv)>2:                      # texts and plurals already translated in the iPhone app
    app=json.load(open(sys.argv[2]+'/DecaStep/Translations.json',encoding='utf-8')); sw=open(sys.argv[2]+'/DecaStep/L10n.swift',encoding='utf-8').read()
    for k in keys:
        if k in app and k not in ex['t']: ex['t'][k]={l:app[k][l] for l in LS}
    for k in ("zi","săptămână","lună","an","oră","minut","notiță","rezultat","pas"):
        i=sw.find('"'+k+'": ["ro"')+len(k)+5; 
        if i<len(k)+5: print('no plural',k); continue
        ex['n'][k]={m[0]:json.loads('['+m[1]+']') for m in re.findall(r'"(\w\w)": \[([^\]]*)\]',sw[i:i+700])[:6]}
    ex['t']={k:v for k,v in sorted(ex['t'].items()) if k in keys}; json.dump(ex,open(H+'texts.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
miss=[k for k in sorted(keys) if k not in ex['t']]
for l in LS+('ro',): json.dump({'t':{} if l=='ro' else {k:v[l] for k,v in ex['t'].items()},'n':{k:v[l] for k,v in ex['n'].items()}},open(O+f'lang/{l}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(keys),'texts, missing:',len(miss)); print('\n'.join(miss))
