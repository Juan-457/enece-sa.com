import re, pathlib
R=pathlib.Path('/workspace/enece-propuesta/site-v3'); S=R/'src'
W={'l':(1000,2000),'p':(640,1200)}
def pic(m):
    name,tag,sizes,alt=m.group(1),m.group(2),m.group(3),m.group(4)
    a,b=W[tag]; h=lambda w:int(w/(1.5 if tag=='l' else .8))
    base=f'assets/img/{name}-{tag}'
    return (f'<picture><source type="image/avif" srcset="{base}-{a}.avif {a}w, {base}-{b}.avif {b}w" sizes="{sizes}" />'
            f'<img src="{base}-{a}.webp" srcset="{base}-{a}.webp {a}w, {base}-{b}.webp {b}w" sizes="{sizes}" alt="{alt}" width="{b}" height="{h(b)}" loading="lazy" decoding="async" /></picture>')
logo=(S/'logo-symbol.svg').read_text()
use='<svg class="logo" viewBox="0 0 2712 1288" aria-hidden="true" focusable="false"><use href="#logo-enece"/></svg>'
foot=(S/'footer.tpl.html').read_text().replace('<img src="assets/img/logo-enece-blanco.png" alt="" width="1200" height="480" loading="lazy" />',use)
for tpl,out in (('index.tpl.html','index.html'),('trabaja.tpl.html','trabaja-con-nosotros.html')):
    s=(S/tpl).read_text()
    s=s.replace('{{footer}}',foot).replace('{{logo-use}}',use)
    s=s.replace('<img src="assets/img/logo-enece-blanco.png" alt="ENECE" width="120" height="48" />',use)
    s=s.replace('<body>','<body>\n  '+logo,1).replace('<body class="page-join">','<body class="page-join">\n  '+logo,1)
    s=re.sub(r'\{\{pic\|([\w-]+)\|(l|p)\|([^|]*)\|([^}]*)\}\}',pic,s)
    assert '{{' not in s, re.findall(r'\{\{[^}]*\}\}',s)
    (R/out).write_text(s); print(out,len(s))
