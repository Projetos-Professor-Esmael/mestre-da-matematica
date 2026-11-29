#!/usr/bin/env python3
"""Gera a base fixa do site (data/ e assets/img/) a partir do zip de livros e questões.
Uso: python3 tools/build_base.py PASTA_DESCOMPACTADA [--incluir-livros-grandes]
Os dois livros volumosos (Euclides e Stewart) ficam fora da base pública por direitos autorais;
o professor pode importá-los no próprio navegador, na aba Biblioteca."""
import sys, re, json, hashlib, subprocess, io
from pathlib import Path
from PIL import Image
from docx import Document
from docx.text.paragraph import Paragraph
from docx.table import Table

SRC = Path(sys.argv[1]); OUT = Path(__file__).resolve().parent.parent
INCL = '--incluir-livros-grandes' in sys.argv
dec = lambda s: re.sub(r'#U([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1),16)), s)

TOPICS = [
 ('aritmetica','Aritmética e números','#f4b6c2',['aritmetica','numeros e opera','adic','classe ordem','divisibilidade','inteiros','racionais','valor monet','resolu','tabelas e contagem'],1),
 ('fracoes','Frações e decimais','#f9d5a7',['fra','proporcion','medidas e'],1),
 ('unidades','Unidades e grandezas','#fff1a8',['unidades'],1),
 ('algebra','Álgebra e equações','#c5e8b7',['equa','produtos not','sequencia','sistema','potencia','radicais','reais','polin','complexos','pa.'],2),
 ('funcoes','Funções','#b5e0e5',['fun','intervalos','conjuntos','exponencial','log'],2),
 ('geoplana','Geometria plana','#c9c6f0',['geometria','angulos','triang','quadril','poligon','circ','pit','tales','semelhanca','quadrado','paralelogramo'],2),
 ('geoesp','Geometria espacial e analítica','#e3c6f0',['solid','distancia'],3),
 ('trigo','Trigonometria','#f5c9e0',['trigon','trogon'],3),
 ('matrizes','Matrizes e determinantes','#d6e6c3',['matriz','determinante'],3),
 ('contagem','Combinatória e probabilidade','#f7d9c4',['combinat','probabilidade'],3),
 ('estatistica','Estatística e gráficos','#c4e0f7',['estat','dispers','medias','graficos'],2),
 ('financeira','Matemática financeira','#e8dcb8',['juros','porcentagem'],2),
 ('concursos','Provas e simulados','#d9d9e8',['simulado','afa','prova','enem','lista-nvel','a-cn','cn-','aula-cn','avaliao','questoes-2','questoes-3','9 ano'],3),
]
ORDER = ['concursos','trigo','matrizes','contagem','financeira','estatistica','geoesp','geoplana','funcoes','algebra','unidades','fracoes']
TD = {t[0]:t for t in TOPICS}
def topic_of(name):
    n = name.lower()
    for tid in ORDER:
        if any(k in n for k in TD[tid][3]): return tid
    return 'aritmetica'
norm = lambda t: re.sub(r'\s+',' ',t).strip()

QSPLIT = re.compile(r'^\s*(?:quest[aã]o\s*)?(\d{1,3})\s*[\.\)\-–:]\s*(?=\S)', re.I)
def split_q(lines):
    qs, cur = [], None
    for txt, img in lines:
        m = QSPLIT.match(txt)
        if m and (cur is None or int(m.group(1)) != cur['n']):
            if cur: qs.append(cur)
            cur = {'n':int(m.group(1)),'t':norm(txt[m.end():]),'img':[]}
        elif cur is not None and txt.strip():
            cur['t'] = cur['t']+' \n'+norm(txt)
        if img and cur is not None: cur['img'] += img
    if cur: qs.append(cur)
    qs = [q for q in qs if len(q['t'])>12 or q['img']]
    if len(qs)<3:  # sem numeração detectável: blocos por parágrafo
        qs, cur = [], None; ALT = re.compile(r'^\s*\(?[a-eA-E][\)\.]\s')
        for txt, img in lines:
            t = norm(txt)
            if len(t)>=35 and not ALT.match(t) and (cur is None or len(cur['t'])>60):
                if cur: qs.append(cur)
                cur = {'n':len(qs)+1,'t':t,'img':[]}
            elif cur is not None and t: cur['t'] += ' \n'+t
            if img and cur is not None: cur['img'] += img
        if cur: qs.append(cur)
        qs = [q for q in qs if len(q['t'])>30]
    return qs

seen_img = {}
def save_img(blob):
    h = hashlib.md5(blob).hexdigest()[:12]
    if h in seen_img: return seen_img[h]
    seen_img[h] = None
    try:
        im = Image.open(io.BytesIO(blob)); im.load()
        if im.width<110 or im.height<60 or len(blob)<4000: return None
        im = im.convert('RGBA' if im.mode in ('P','LA','RGBA') else 'RGB')
        if im.width>760: im = im.resize((760,int(im.height*760/im.width)))
        fn = f'{h}.webp'; im.save(OUT/'assets/img'/fn,'WEBP',quality=68,method=4)
        seen_img[h]=fn
    except Exception: pass
    return seen_img[h]

BL='{http://schemas.openxmlformats.org/drawingml/2006/main}blip'
EMB='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed'
def read_docx(p):
    d = Document(str(p)); rels = d.part.rels; lines=[]; cnt={}
    W_='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    for el in d.element.body.iterchildren():
        if el.tag.endswith('}p'):
            par = Paragraph(el,d); imgs=[]
            npr = el.find(f'{W_}pPr/{W_}numPr')
            pre = ''
            if npr is not None and par.text.strip():
                lv = npr.find(f'{W_}ilvl'); ni = npr.find(f'{W_}numId')
                lv = int(lv.get(f'{W_}val')) if lv is not None else 0; ni = ni.get(f'{W_}val') if ni is not None else '0'
                c = cnt.setdefault(ni,{}); c[lv] = c.get(lv,0)+1
                for k in list(c):
                    if k>lv: del c[k]
                pre = f'{c[lv]}. ' if lv==0 else f'{chr(96+((c[lv]-1)%26+1))}) '
            for b in par._p.iter(BL):
                r = rels.get(b.get(EMB))
                if r is not None and 'image' in r.reltype:
                    f = save_img(r.target_part.blob)
                    if f: imgs.append(f)
            lines.append((pre+par.text, imgs))
        elif el.tag.endswith('}tbl'):
            for row in Table(el,d).rows:
                lines.append((' | '.join(dict.fromkeys(c.text.strip() for c in row.cells)),[]))
    return lines
def read_pdf(p, layout=False):
    r = subprocess.run(['pdftotext']+(['-layout'] if layout else [])+[str(p),'-'],capture_output=True,text=True)
    return r.stdout.split('\f')

files = sorted(SRC.rglob('*'), key=lambda p: (p.suffix!='.docx', len(str(p))))
docs, questions, hashes, books = [], [], set(), {}
for p in files:
    if not p.is_file() or p.suffix.lower() not in ('.docx','.pdf'): continue
    name = dec(p.stem); lname = name.lower(); top = p.parent==SRC
    if top and p.suffix=='.pdf' and not lname.startswith('quest'):
        slug = re.sub(r'[^a-z0-9]+','-',lname)[:40].strip('-')
        if any(k in lname for k in ('elementos','maiores_problemas')) and not INCL:
            print('fora da base pública (direitos autorais):',name); continue
        books[slug] = [norm(x) for x in read_pdf(p)]
        docs.append({'id':slug,'titulo':re.sub(r'\s+',' ',name.replace('_',' ')).strip(),'tipo':'livro','topico':'livros','paginas':len(books[slug])}); continue
    kind = 'resolucao' if re.search(r'respost|resolu|gabarit',lname) else 'questoes'
    try: lines = read_docx(p) if p.suffix.lower()=='.docx' else [(l,[]) for pg in read_pdf(p,True) for l in pg.split('\n')]
    except Exception as e: print('erro',name,e); continue
    full = norm(' '.join(t for t,_ in lines))
    if len(full)<40: continue
    hsh = hashlib.md5(re.sub(r'\W','',full.lower()).encode()).hexdigest()
    if hsh in hashes: continue
    hashes.add(hsh); did = 'd'+hsh[:7]; tp = topic_of(name)
    qs = split_q(lines) if kind=='questoes' else []
    docs.append({'id':did,'titulo':re.sub(r'\s+',' ',name).strip(),'tipo':kind,'topico':tp,'questoes':len(qs),'texto':full[:5000] if kind=='resolucao' else ''})
    for q in qs:
        questions.append({'id':f'{did}-{q["n"]}','doc':did,'n':q['n'],'topico':tp,'t':q['t'][:900],'img':list(dict.fromkeys(q['img']))[:3]})

CUE = re.compile(r'\?|calcul|determin|qual |quais|quant|resolv|encontr|simplific|efetu|\bdad[oa]s?\b|\bsej[ao]m?\b|ache|obtenh|escrev|indiqu|assinal|expresse|classifiq|\ba\)|\(a\)|\bsabendo|considere|represent|verifiq|justifiq|demonstr', re.I)
BAD = re.compile(r'^(logo|portanto|assim|ent[aã]o|resposta|gabarito|solu[cç][aã]o|resolu[cç][aã]o|temos|substitu|como |note|observe que|sendo assim|isso|ou seja)', re.I)
questions = [q for q in questions if len(q['t'])>=40 and CUE.search(q['t']) and not BAD.match(q['t'])]
uniq, keys = [], set()
for q in questions:
    k = re.sub(r'\W','',q['t'].lower())[:120]
    if k not in keys: keys.add(k); uniq.append(q)
W = lambda f,o: (OUT/'data'/f).write_text(json.dumps(o,ensure_ascii=False,separators=(',',':')))
W('topicos.json',[{'id':t[0],'nome':t[1],'cor':t[2],'nivel':t[4]} for t in TOPICS])
W('docs.json',docs); W('questoes.json',uniq)
for s,pg in books.items(): W(f'livro-{s}.json',pg)
print(f'{len(docs)} documentos, {len(uniq)} questões, {len([f for f in set(seen_img.values()) if f])} imagens')
