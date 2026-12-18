import re,base64,pathlib
D=pathlib.Path('/tmp/claude-0/deps/node_modules')
import subprocess,json
s=open('src.html').read()
js=subprocess.run(['/tmp/claude-0/deps/node_modules/.bin/esbuild','w/widgets.jsx','--jsx=transform','--jsx-factory=React.createElement','--jsx-fragment=React.Fragment','--target=es2018','--minify'],capture_output=True,text=True,check=True).stdout.replace('</','<\\/')
art=open('w/articles.js').read().replace('/*FAQ_POGRESNE*/',json.dumps(json.load(open('w/faq.json')),ensure_ascii=False))
s=s.replace('/*TLSPRITE*/',open('w/tl-sprite.svg').read()).replace('/*ARTICLES*/',art).replace('/*WCSS*/',open('w/widgets.css').read()).replace('/*WJS*/',js)
faces=''
R={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212','latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+20A0-20C0'}
for pkg,fam in [('zalando-sans','Zalando Sans'),('zalando-sans-expanded','Zalando Sans Expanded')]:
    for w in (400,600,700):
        for sub,rng in R.items():
            b=base64.b64encode((D/f'@fontsource/{pkg}/files/{pkg}-{sub}-{w}-normal.woff2').read_bytes()).decode()
            faces+=f'@font-face{{font-family:"{fam}";font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format("woff2");unicode-range:{rng}}}\n'
logo=open('/tmp/claude-0/logo/vec.svg').read()
logo=re.sub(r'\s*width="1406" height="291"',' aria-hidden="true"',logo,count=1).replace('\n','')
for k,f in [('IG','instagram'),('TT','tiktok')]:
    s=s.replace(f'/*{k}*/',re.search(r' d="([^"]+)"',(D/f'simple-icons/icons/{f}.svg').read_text())[1])
s=s.replace('/*FONTS*/',faces).replace('/*LOGO*/',logo)
open('index.html','w').write(s)
loc=s
for n,f in [('react/18.3.1/umd/react.production.min.js','react.js'),('react-dom/18.3.1/umd/react-dom.production.min.js','react-dom.js')]:
    loc=loc.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/'+n+'"></script>','<script>'+open('/tmp/claude-0/deps/'+f).read().replace('</','<\\/')+'</script>')
s=loc
open('wrap.html','w').write('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style>'+s)
