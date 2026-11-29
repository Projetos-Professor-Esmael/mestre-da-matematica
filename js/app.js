import {gerar,conferir} from './gen.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const today=()=>new Date().toISOString().slice(0,10);
const CDN='https://cdnjs.cloudflare.com/ajax/libs/';
const LIBS={tess:CDN+'tesseract.js/5.1.1/tesseract.min.js',pdf:CDN+'pdf.js/3.11.174/pdf.min.js',mam:CDN+'mammoth/1.6.0/mammoth.browser.min.js'};
const loaded={};const load=k=>loaded[k]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIBS[k];s.onload=ok;s.onerror=()=>no(new Error('Não foi possível carregar o módulo. Confira a conexão.'));document.head.append(s)});
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2800)}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="card">${h}<p><button class="btn alt" data-act="fechar">Fechar</button></p></div>`;m.onclick=e=>{if(e.target===m)m.remove()};document.body.append(m);return m}
function dl(nome,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

/* ---------- armazenamento ---------- */
const DEF={v:1,nome:'',hist:[],hide:[],cart:[],gen:[],editais:[],ativo:null,provas:[],meta:70,bk:null};
let S;try{S={...DEF,...JSON.parse(localStorage.getItem('pe.state')||'{}')}}catch{S={...DEF}}
const save=()=>{try{localStorage.setItem('pe.state',JSON.stringify(S))}catch{toast('Espaço do navegador cheio. Faça um backup.')}};
const idb=()=>new Promise((ok,no)=>{const q=indexedDB.open('pe',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const kvGet=async k=>{try{const d=await idb();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})}catch{}};
const kvSet=async(k,v)=>{try{const d=await idb();await new Promise(r=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=r;t.onerror=r})}catch{}};
let U={docs:[],qs:[],pages:{}},TOP=[],TM={},BASE=[],DOCS=[];
async function snapshot(){const l=(await kvGet('snap'))||[];l.unshift({d:new Date().toISOString(),state:S});await kvSet('snap',l.slice(0,5))}
function rec(t,ok,s='gen'){S.hist.push({d:today(),t,ok:!!ok,s});save();if(S.hist.length%10===0)snapshot()}

/* ---------- conteúdo pedagógico ---------- */
const LES={
aritmetica:{r:'Operações com inteiros, ordem das operações, MMC e MDC. Quase tudo que vem depois se apoia aqui.',p:['Resolva parênteses, depois potências e raízes, depois × e ÷, por fim + e −.','Sinais iguais na multiplicação dão positivo; sinais diferentes dão negativo.','MMC(a, b) × MDC(a, b) = a × b.'],q:'Calcule 12 − 3 × (4 − 6).',s:'Parênteses: 4 − 6 = −2. Multiplicação: 3 × (−2) = −6. Então 12 − (−6) = 18.',x:'Subtrair da esquerda para a direita sem respeitar a prioridade da multiplicação.'},
fracoes:{r:'Frações, decimais, razão e proporção. É o tema em que mais se ensina errado por falta de significado.',p:['Para somar, leve ao mesmo denominador; para multiplicar, multiplique numeradores e denominadores.','Dividir por uma fração é multiplicar pelo inverso.','Em proporções, o produto dos meios é igual ao produto dos extremos.'],q:'Quanto é 3/4 de 80?',s:'80 ÷ 4 = 20 e 20 × 3 = 60.',x:'Somar numerador com numerador e denominador com denominador.'},
unidades:{r:'Unidades de comprimento, área, volume, massa e tempo, com atenção às potências.',p:['Cada passo de comprimento vale 10; de área, 100; de volume, 1000.','1 L = 1 dm³ = 1000 mL.','Horas e minutos usam base 60.'],q:'Quantos cm² há em 3 m²?',s:'1 m² = 10 000 cm². Logo 3 m² = 30 000 cm².',x:'Usar 100 para converter área, esquecendo que a medida está ao quadrado.'},
algebra:{r:'Equações do 1º e 2º graus, produtos notáveis, sistemas, potências, radicais e progressões.',p:['Equação do 1º grau: isole x aplicando a mesma operação nos dois lados.','2º grau: Δ = b² − 4ac; x = (−b ± √Δ) / 2a. Soma = −b/a e produto = c/a.','PA: aₙ = a₁ + (n − 1)r. PG: aₙ = a₁·qⁿ⁻¹.'],q:'Resolva x² − 5x + 6 = 0.',s:'Soma 5 e produto 6: as raízes são 2 e 3.',x:'(a + b)² = a² + b², esquecendo o termo 2ab.'},
funcoes:{r:'Função afim, quadrática, exponencial e logarítmica, com leitura de gráficos.',p:['Afim: f(x) = ax + b; a é a inclinação e b o intercepto.','Quadrática: vértice em xᵥ = −b/2a; concavidade pelo sinal de a.','log_b(x) = y significa bʸ = x.'],q:'Se f(x) = 2x + 5, quanto vale f(3)?',s:'f(3) = 2·3 + 5 = 11.',x:'Confundir domínio com imagem.'},
geoplana:{r:'Ângulos, triângulos, quadriláteros, polígonos, circunferência, semelhança, Tales e Pitágoras.',p:['Soma dos ângulos internos de um triângulo: 180°. De um polígono: (n − 2)·180°.','Pitágoras: a² + b² = c², válido só em triângulo retângulo.','Triângulos semelhantes têm lados proporcionais e ângulos iguais.'],q:'Catetos 6 e 8. Qual a hipotenusa?',s:'36 + 64 = 100, então c = 10.',x:'Aplicar Pitágoras sem verificar o ângulo reto.'},
geoesp:{r:'Sólidos geométricos e geometria analítica (pontos, retas e distâncias).',p:['Volume de prisma e cilindro: área da base × altura.','Pirâmide e cone: um terço da área da base × altura.','Distância entre pontos: √(Δx² + Δy²).'],q:'Distância entre (0,0) e (6,8).',s:'√(36 + 64) = 10.',x:'Misturar área da base com área total.'},
trigo:{r:'Razões trigonométricas no triângulo retângulo e no ciclo.',p:['sen = oposto/hipotenusa; cos = adjacente/hipotenusa; tg = oposto/adjacente.','Relação fundamental: sen²x + cos²x = 1.','Ângulos notáveis: 30°, 45° e 60°.'],q:'Se sen x = 3/5 (x agudo), qual o cos x?',s:'cos²x = 1 − 9/25 = 16/25, então cos x = 4/5.',x:'Trocar cateto oposto por adjacente.'},
matrizes:{r:'Operações com matrizes, determinantes e inversa.',p:['Só se somam matrizes de mesma ordem.','Produto AB exige colunas de A = linhas de B, e AB ≠ BA em geral.','det 2×2 = ad − bc. A inversa existe se det ≠ 0.'],q:'det [[2,3],[1,4]]?',s:'2·4 − 3·1 = 5.',x:'Multiplicar matrizes elemento a elemento.'},
contagem:{r:'Princípio multiplicativo, arranjos, permutações, combinações e probabilidade.',p:['Se há m escolhas e depois n escolhas, são m·n possibilidades.','Combinação quando a ordem não importa: C(n,k) = n!/(k!(n−k)!).','P(evento) = casos favoráveis / casos possíveis.'],q:'De quantas formas escolher 2 de 5 pessoas?',s:'C(5,2) = 10.',x:'Usar arranjo quando a ordem não importa.'},
estatistica:{r:'Média, mediana, moda, medidas de dispersão e leitura de gráficos e tabelas.',p:['Média: soma dos valores dividida pela quantidade.','Mediana: valor central dos dados em ordem.','Desvio padrão mede o quanto os dados se afastam da média.'],q:'Mediana de 3, 9, 4, 7, 5?',s:'Ordem: 3, 4, 5, 7, 9. Mediana 5.',x:'Calcular a mediana sem ordenar os dados.'},
financeira:{r:'Porcentagem, juros simples e compostos, aumentos e descontos.',p:['Aumento de p%: multiplique por (1 + p/100). Desconto: por (1 − p/100).','Juros simples: J = C·i·t.','Montante composto: M = C(1 + i)ᵗ.'],q:'R$ 200 com aumento de 15%?',s:'200 × 1,15 = R$ 230.',x:'Somar dois aumentos sucessivos como se fossem um só.'},
concursos:{r:'Treino misto no formato de provas e simulados, com tempo e variedade de temas.',p:['Leia o enunciado inteiro antes de calcular.','Comece pelas questões de que tem mais segurança.','Revise unidades e o que a pergunta pede.'],q:'Pratique abaixo, com temas variados.',s:'',x:'Gastar muito tempo em uma única questão.'}};
const KEYS={aritmetica:/mmc|mdc|divisib|inteiros|numeros naturais|primos|racionais|operacoes/g,fracoes:/fracao|fracoes|decimais|proporc|razao|regra de tres|grandezas/g,unidades:/unidades|medidas|sistema metrico/g,algebra:/equacao|equacoes|inequac|sistema|polinom|fatora|produtos notaveis|radica|potencia|progress|sequenc|complex/g,funcoes:/funcao|funcoes|conjuntos|intervalos|logaritm|exponencial|modular/g,geoplana:/geometria plana|triangul|poligon|circunfer|area|perimetro|semelhanca|tales|pitagoras|angulos|quadrilater/g,geoesp:/geometria espacial|solidos|volume|prisma|piramide|cilindro|esfera|geometria analitica|distancia/g,trigo:/trigonom|seno|cosseno|tangente/g,matrizes:/matriz|matrizes|determinante|escalonamento/g,contagem:/combinatoria|combinac|arranjo|permutac|probabilidade|contagem/g,estatistica:/estatistica|media|mediana|moda|desvio|grafico|dispersao/g,financeira:/juros|porcentagem|matematica financeira|desconto/g,concursos:/$^/g};
const topicOf=t=>{const n=norm(t);let b='aritmetica',m=0;for(const k in KEYS){const c=(n.match(KEYS[k])||[]).length;if(c>m){m=c;b=k}}return b};
const pesosDe=txt=>{const n=norm(txt),p={};for(const t in KEYS){const c=(n.match(KEYS[t])||[]).length;p[t]=c===0?0:c<3?1:c<6?2:3}p.concursos=Object.values(p).some(v=>v)?1:0;return p};
const ed=()=>S.editais.find(e=>e.id===S.ativo);
const ordem=()=>{const e=ed();return [...TOP].sort((a,b)=>e?((e.pesos[b.id]||0)-(e.pesos[a.id]||0)||a.nivel-b.nivel):a.nivel-b.nivel)};
const dom=t=>{const h=S.hist.filter(x=>x.t===t).slice(-30);if(!h.length)return 0;return Math.round(100*h.filter(x=>x.ok).length/h.length*Math.min(1,h.length/8))};
const nQ=t=>S.hist.filter(x=>x.t===t).length;
const bank=()=>BASE.concat(U.qs).filter(q=>!S.hide.includes(q.id));
const docT=id=>(DOCS.find(d=>d.id===id)||U.docs.find(d=>d.id===id)||{}).titulo||'Arquivo importado';
const qHtml=q=>`<div class="q">${esc(q.t)}</div>${(q.img||[]).map(i=>`<img loading="lazy" src="assets/img/${i}" alt="Figura da questão">`).join('')}`;
const chip=t=>`<span class="chip" style="--c:${TM[t].cor}">${esc(TM[t].nome)}</span>`;
const tsel=(id,all)=>`<select id="${id}">${all?'<option value="">Todos os temas</option>':''}${TOP.map(t=>`<option value="${t.id}">${esc(t.nome)}</option>`).join('')}</select>`;
const view=h=>{$('#view').innerHTML=h;scrollTo(0,0)};

/* ---------- leitura de arquivos e quebra em questões ---------- */
async function lerArquivo(f){const ext=f.name.split('.').pop().toLowerCase();
 if(ext==='pdf'){await load('pdf');pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.js/3.11.174/pdf.worker.min.js';const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;const pg=[];for(let i=1;i<=pdf.numPages;i++){const c=await(await pdf.getPage(i)).getTextContent();pg.push(c.items.map(x=>x.str).join(' '))}return pg}
 if(ext==='docx'){await load('mam');const t=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;return t.match(/[\s\S]{1,2500}(?:\s|$)/g)||[t]}
 const t=await f.text();return t.match(/[\s\S]{1,2500}(?:\s|$)/g)||[t]}
function splitSeq(txt){const st=[];let pos=0,n=1;for(;;){const re=new RegExp(`(?:^|\\s)${n}\\s*[.)\\-]\\s+(?=\\S)`,'g');re.lastIndex=pos;const m=re.exec(txt);if(!m)break;st.push([m.index+m[0].length,m.index]);pos=m.index+m[0].length;n++}
 if(st.length<3){return txt.split(/\n\s*\n/).map(s=>s.trim()).filter(s=>s.length>30).map((t,i)=>({n:i+1,t:t.slice(0,900)}))}
 return st.map((s,i)=>({n:i+1,t:txt.slice(s[0],st[i+1]?st[i+1][1]:s[0]+900).trim().slice(0,900)})).filter(q=>q.t.length>15)}

/* ---------- rotas ---------- */
const NAV=[['inicio','Início'],['trilha','Trilha'],['banco','Banco'],['prova','Prova'],['foto','Foto'],['edital','Edital'],['biblioteca','Biblioteca'],['figuras','Figuras'],['backup','Backup'],['sobre','Sobre']];
const R={inicio,trilha,estudar,banco,prova,foto,edital,biblioteca,figuras,backup,sobre};
function route(){const [r,a]=(location.hash.slice(2)||'inicio').split('/');$('#nav').innerHTML=NAV.map(([k,n])=>`<a href="#/${k}" class="${k===r||(r==='estudar'&&k==='trilha')?'on':''}">${n}</a>`).join('');(R[r]||inicio)(a);$('#view').focus({preventScroll:true})}

/* ---------- início / dashboard ---------- */
function inicio(){const H=S.hist,ok=H.filter(x=>x.ok).length,pct=H.length?Math.round(100*ok/H.length):0;
 const sc=ordem().filter(t=>!ed()||ed().pesos[t.id]>0),geral=sc.length?Math.round(sc.reduce((a,t)=>a+dom(t.id),0)/sc.length):0;
 const dias=new Set(H.map(x=>x.d));let streak=0;const d=new Date();if(!dias.has(today()))d.setDate(d.getDate()-1);while(dias.has(d.toISOString().slice(0,10))){streak++;d.setDate(d.getDate()-1)}
 const last=[...Array(14)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-13+i);const k=x.toISOString().slice(0,10);return H.filter(h=>h.d===k).length});const mx=Math.max(1,...last);
 const prox=sc.filter(t=>dom(t.id)<S.meta)[0],e=ed();
 const dias_bk=S.bk?Math.floor((Date.now()-new Date(S.bk))/864e5):null;
 view(`<section class="hero"><h1>${S.nome?`Olá, ${esc(S.nome)}.`:'Bem-vindo, professor.'} Vamos estudar?</h1><p>${prox?`O próximo passo da sua trilha é <b>${esc(prox.nome)}</b>. Dez minutos de prática já fazem diferença.`:'Você chegou à meta em todos os temas da trilha atual. Que tal importar um novo livro ou edital?'}</p>
 <div class="row">${prox?`<a class="btn" href="#/estudar/${prox.id}">Continuar estudando</a>`:''}<a class="btn alt" href="#/foto">Enviar prova por foto</a><a class="btn alt" href="#/prova">Montar prova</a></div>
 ${S.nome?'':`<div class="row" style="margin-top:14px"><input class="grow" id="nome" placeholder="Como você gosta de ser chamado?" style="max-width:320px"><button class="btn sm" data-act="nome">Salvar nome</button></div>`}</section>
 <div class="grid g4"><div class="card tint kpi" style="--c:var(--ac)"><div class="row"><div class="ring" style="--p:${geral}"><div>${geral}%</div></div></div><span>Domínio geral${e?' (edital ativo)':''}</span></div>
 <div class="card tint kpi" style="--c:var(--ro)"><b>${H.length}</b><span>exercícios respondidos</span></div>
 <div class="card tint kpi" style="--c:var(--ac2)"><b>${pct}%</b><span>de acertos</span></div>
 <div class="card tint kpi" style="--c:var(--am)"><b>${streak} ${streak===1?'dia':'dias'}</b><span>de estudo seguidos</span></div></div>
 <div class="grid g2" style="margin-top:16px"><div class="card"><h2>Domínio por tema</h2>${ordem().map(t=>`<div style="margin:11px 0"><div class="row" style="justify-content:space-between"><a href="#/estudar/${t.id}" style="text-decoration:none"><b>${esc(t.nome)}</b></a><span class="mu sm">${dom(t.id)}% · ${nQ(t.id)} ex.</span></div><div class="bar"><i style="width:${dom(t.id)}%;--c:${t.cor}"></i></div></div>`).join('')}</div>
 <div style="display:grid;gap:16px;align-content:start"><div class="card"><h2>Últimos 14 dias</h2><div class="days">${last.map(n=>`<i title="${n} exercícios" style="height:${Math.max(5,n/mx*100)}%"></i>`).join('')}</div></div>
 <div class="card"><h2>Edital</h2>${e?`<p>Estudando para <b>${esc(e.nome)}</b>. A trilha prioriza os temas cobrados.</p>`:'<p class="mu">Nenhum edital ativo. Cole o conteúdo programático e a trilha se ajusta.</p>'}<a class="btn alt sm" href="#/edital">${e?'Trocar edital':'Adicionar edital'}</a></div>
 <div class="card tint" style="--c:var(--pe)"><h2>Seus dados</h2><p class="sm">${dias_bk===null?'Você ainda não fez nenhum backup.':dias_bk>7?`O último backup foi há ${dias_bk} dias.`:'Backup em dia.'} Tudo fica salvo apenas neste navegador.</p><a class="btn alt sm" href="#/backup">Abrir backup</a></div></div></div>`)}

/* ---------- trilha e estudo ---------- */
function trilha(){const e=ed();view(`<h1>Trilha de estudo</h1><p class="mu">${e?`Ordenada para o edital <b>${esc(e.nome)}</b>.`:'Ordenada do básico ao avançado. Alcance '+S.meta+'% em cada tema para avançar com tranquilidade.'}</p><div class="grid g2">${ordem().map((t,i)=>{const d=dom(t.id),w=e?e.pesos[t.id]:null,fora=e&&!w;return `<div class="card tint" style="--c:${t.cor};${fora?'opacity:.6':''}"><div class="row" style="justify-content:space-between"><span class="chip" style="--c:${t.cor}">Etapa ${i+1}</span>${e?`<span class="sm mu">${fora?'fora do edital':'peso '+w+' de 3'}</span>`:''}</div><h3 style="margin-top:8px">${esc(t.nome)}</h3><p class="sm mu">${esc(LES[t.id].r)}</p><div class="bar"><i style="width:${d}%;--c:${t.cor}"></i></div><div class="row" style="margin-top:12px;justify-content:space-between"><span class="sm">${d>=S.meta?'✓ Meta alcançada':d?`${d}% de domínio`:'Ainda não iniciado'}</span><span class="row"><a class="btn sm" href="#/estudar/${t.id}">Estudar</a><a class="btn alt sm" href="#/banco/${t.id}">Banco</a></span></div></div>`}).join('')}</div>`)}
let ses;
function estudar(tid){if(!TM[tid])return trilha();const l=LES[tid],T=TM[tid];ses={t:tid,q:gerar(tid),done:false,n:0,ok:0};
 const amostra=bank().filter(q=>q.topico===tid).sort(()=>Math.random()-.5).slice(0,4);
 view(`<h1>${esc(T.nome)}</h1><div class="card tint" style="--c:${T.cor}"><h2>Antes de praticar</h2><p>${esc(l.r)}</p><ol>${l.p.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${l.s?`<p><b>Exemplo.</b> ${esc(l.q)}<br><span class="mu">${esc(l.s)}</span></p>`:''}<p class="sm"><b>Erro frequente:</b> ${esc(l.x)}</p></div>
 <h2 style="margin-top:22px">Prática com correção</h2><div class="card" id="sess"></div>
 <h2 style="margin-top:22px">Questões do banco sobre este tema</h2><p class="mu sm">Resolva no papel e avalie sua resposta com honestidade. Isso alimenta o seu domínio.</p>${amostra.length?amostra.map(q=>`<div class="card" style="margin-bottom:12px">${qHtml(q)}<div class="row" style="margin-top:10px"><span class="mu sm grow">${esc(docT(q.doc))}</span><button class="btn ok sm" data-act="auto" data-id="${q.id}" data-v="1">Acertei</button><button class="btn er sm" data-act="auto" data-id="${q.id}" data-v="0">Errei</button></div></div>`).join(''):'<p class="mu">Sem questões do banco para este tema ainda. Importe um livro na Biblioteca.</p>'}`);sess()}
function sess(){const s=ses,box=$('#sess');if(!box)return;
 box.innerHTML=`<div class="row" style="justify-content:space-between"><span class="mu sm">Questão ${s.n+1} · acertos nesta sessão: ${s.ok}/${s.n}</span></div><div class="q" style="font-size:1.1rem;margin:10px 0">${esc(s.q.q)}</div>${s.done?`<div class="fb ${s.res?'ok':'er'}"><b>${s.res?'Isso mesmo!':'Ainda não foi desta vez.'}</b> Resposta: <b>${esc(s.q.show)}</b><br>${esc(s.q.sol)}</div><p><button class="btn" data-act="prox">Próxima questão</button></p>`:`<div class="row"><input class="grow" id="resp" inputmode="decimal" autocomplete="off" placeholder="Digite sua resposta" style="max-width:260px"><button class="btn" data-act="conf">Conferir</button><button class="btn alt" data-act="nao">Não sei</button></div>`}`;
 $('#resp')?.focus();$('#resp')?.addEventListener('keydown',e=>{if(e.key==='Enter')$('[data-act=conf]').click()})}

/* ---------- banco ---------- */
let bf={t:'',q:'',p:0};
function banco(a){if(a&&TM[a])bf={t:a,q:'',p:0};const tk=norm(bf.q).split(/\s+/).filter(Boolean);
 const L=bank().filter(q=>(!bf.t||q.topico===bf.t)&&tk.every(w=>norm(q.t).includes(w)));const per=12,pg=Math.max(0,Math.min(bf.p,Math.ceil(L.length/per)-1));
 view(`<h1>Banco de questões</h1><div class="card no-print"><div class="row"><div class="grow">${tsel('bt',1)}</div><input class="grow" id="bq" placeholder="Buscar por palavra (ex.: triângulo, juros)" value="${esc(bf.q)}"><button class="btn" data-act="bbuscar">Buscar</button></div><p class="sm mu" style="margin:8px 0 0">${L.length} questões encontradas · ${S.cart.length} na prova</p></div>
 ${L.slice(pg*per,pg*per+per).map(q=>`<div class="card" style="margin-top:12px">${chip(q.topico)}<div style="margin-top:8px">${qHtml(q)}</div><div class="row" style="margin-top:10px"><span class="mu sm grow">${esc(docT(q.doc))}</span><button class="btn alt sm" data-act="cart" data-id="${q.id}">${S.cart.includes(q.id)?'✓ Na prova':'Adicionar à prova'}</button><button class="btn alt sm" data-act="esconder" data-id="${q.id}" title="Some do banco">Esconder</button></div></div>`).join('')||'<p class="mu">Nada por aqui. Tente outra palavra.</p>'}
 <div class="row" style="justify-content:center;margin-top:16px"><button class="btn alt sm" data-act="pg" data-d="-1" ${pg?'':'disabled'}>Anterior</button><span class="mu sm">Página ${pg+1} de ${Math.max(1,Math.ceil(L.length/per))}</span><button class="btn alt sm" data-act="pg" data-d="1" ${(pg+1)*per<L.length?'':'disabled'}>Próxima</button></div>`);$('#bt').value=bf.t;$('#bt').onchange=e=>{bf.t=e.target.value;bf.p=0;banco()};$('#bq').onkeydown=e=>{if(e.key==='Enter')$('[data-act=bbuscar]').click()}}

/* ---------- prova / PDF ---------- */
function prova(){const Q=S.cart.map(id=>bank().find(q=>q.id===id)).filter(Boolean);const P=S.prova||{titulo:'Avaliação de Matemática',inst:'',gab:true};
 view(`<h1>Montar prova</h1><div class="grid g2 no-print"><div class="card"><h3>Dados da folha</h3><label>Título</label><input id="pt" value="${esc(P.titulo)}"><label>Instituição ou turma</label><input id="pi" value="${esc(P.inst)}"><label><input type="checkbox" id="pg" style="width:auto" ${P.gab?'checked':''}> Incluir gabarito ao final (exercícios gerados)</label></div>
 <div class="card"><h3>Adicionar questões</h3><div class="row"><div class="grow">${tsel('xt')}</div><input type="number" id="xn" value="5" min="1" max="30" style="width:80px"></div><div class="row" style="margin-top:10px"><button class="btn" data-act="sortear">Sortear do banco</button><button class="btn alt" data-act="gerar">Gerar com gabarito</button><button class="btn er sm" data-act="limpar">Limpar</button></div></div></div>
 <div class="row no-print" style="margin:16px 0"><button class="btn ok" data-act="imprimir">🖨 Imprimir ou salvar em PDF</button><span class="mu sm">Na janela de impressão, escolha “Salvar como PDF”.</span></div>
 <div class="sheet"><h2 style="text-align:center;margin:0">${esc(P.titulo)}</h2><p style="text-align:center;margin:2px 0">${esc(P.inst)}</p><p>Nome: ______________________________ Data: ___/___/_____ Nota: _____</p><hr>
 ${Q.map((q,i)=>`<div class="q"><b>${i+1}.</b> ${esc(q.t)}${(q.img||[]).map(m=>`<br><img src="assets/img/${m}" alt="" style="max-width:70%">`).join('')} <button class="btn alt sm no-print" data-act="cart" data-id="${q.id}">remover</button></div>`).join('')}
 ${S.gen.map((g,i)=>`<div class="q"><b>${Q.length+i+1}.</b> ${esc(g.q)}</div>`).join('')}${!Q.length&&!S.gen.length?'<p class="mu no-print">A prova está vazia. Sorteie questões ou adicione pelo Banco.</p>':''}
 ${P.gab&&S.gen.length?`<hr><h3>Gabarito</h3>${S.gen.map((g,i)=>`<div class="q">${Q.length+i+1}. ${esc(g.show)}</div>`).join('')}`:''}</div>`);
 for(const id of['pt','pi','pg'])$('#'+id).onchange=()=>{S.prova={titulo:$('#pt').value,inst:$('#pi').value,gab:$('#pg').checked};save();prova()}}

/* ---------- foto da prova ---------- */
let FT={itens:[]};
function foto(){view(`<h1>Análise por foto</h1><p class="mu">Fotografe a prova ou a lista resolvida. A leitura do texto acontece no seu aparelho; nenhuma imagem sai dele. Você revisa o texto e marca o desempenho em cada questão.</p>
 <div class="card"><div class="row"><input type="file" id="ff" accept="image/*" capture="environment" class="grow"><button class="btn" data-act="ler">Ler a foto</button></div><div id="fp" style="margin-top:10px"></div></div><div id="fr"></div>`)}
async function lerFoto(){const f=$('#ff').files[0];if(!f)return toast('Escolha uma foto primeiro.');const fp=$('#fp');fp.innerHTML='<p>Preparando a imagem…</p>';
 try{const bm=await createImageBitmap(f),k=Math.min(1,2200/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=bm.width*k;c.height=bm.height*k;const x=c.getContext('2d');x.drawImage(bm,0,0,c.width,c.height);const im=x.getImageData(0,0,c.width,c.height),d=im.data;for(let i=0;i<d.length;i+=4){let g=(d[i]*.3+d[i+1]*.59+d[i+2]*.11);g=g>170?255:Math.max(0,(g-40)*1.25);d[i]=d[i+1]=d[i+2]=g}x.putImageData(im,0,0);
  await load('tess');fp.innerHTML='<p>Lendo o texto… <b id="pc">0%</b> (na primeira vez baixa o idioma português, leva alguns segundos)</p>';
  const {data}=await Tesseract.recognize(c,'por',{logger:m=>{if(m.status==='recognizing text'&&$('#pc'))$('#pc').textContent=Math.round(m.progress*100)+'%'}});
  fp.innerHTML=`<label>Texto reconhecido (corrija o que for preciso)</label><textarea id="ft" rows="10">${esc(data.text)}</textarea><p><button class="btn" data-act="analisar">Analisar questões</button></p>`}catch(e){fp.innerHTML=`<p class="fb er">${esc(e.message)}</p>`}}
let TK;const toks=t=>new Set(norm(t).match(/[a-z]{4,}/g)||[]);
function analisar(){const itens=splitSeq($('#ft').value);if(!itens.length)return toast('Não encontrei questões no texto.');TK??=bank().map(q=>[q,toks(q.t)]);
 FT.itens=itens.map(it=>{const a=toks(it.t);let best=null,bs=0;if(a.size>2)for(const[q,b]of TK){let n=0;for(const w of a)if(b.has(w))n++;const s=n/Math.sqrt(a.size*b.size||1);if(s>bs){bs=s;best=q}}
  return{t:it.t,topico:bs>=.3?best.topico:topicOf(it.t),sim:Math.round(bs*100),ref:bs>=.3?best:null,st:''}});
 $('#fr').innerHTML=`<h2 style="margin-top:20px">Marque o desempenho em cada questão</h2>${FT.itens.map((it,i)=>`<div class="card" style="margin-top:10px"><div class="q sm">${esc(it.t.slice(0,420))}</div><div class="row" style="margin-top:8px"><select data-i="${i}" data-k="topico" class="grow">${TOP.map(t=>`<option value="${t.id}" ${t.id===it.topico?'selected':''}>${esc(t.nome)}</option>`).join('')}</select><button class="btn ok sm" data-act="st" data-i="${i}" data-v="ok">Acertou</button><button class="btn sm" data-act="st" data-i="${i}" data-v="pt" style="background:var(--am)">Parcial</button><button class="btn er sm" data-act="st" data-i="${i}" data-v="no">Errou</button></div>${it.ref?`<p class="mu sm" style="margin:6px 0 0">Parecida com uma questão do banco (${it.sim}% de semelhança): ${esc(docT(it.ref.doc))}</p>`:''}</div>`).join('')}<p><button class="btn" data-act="concluir">Concluir e ver resultado</button></p>`;
 $$('#fr select').forEach(s=>s.onchange=()=>FT.itens[s.dataset.i].topico=s.value)}
function concluir(){const it=FT.itens.filter(x=>x.st);if(!it.length)return toast('Marque ao menos uma questão.');const by={};it.forEach(x=>{(by[x.topico]??=[]).push(x);rec(x.topico,x.st==='ok','foto')});
 S.provas.push({d:today(),n:it.length,by:Object.fromEntries(Object.entries(by).map(([t,l])=>[t,[l.filter(x=>x.st==='ok').length,l.length]]))});save();
 const lab=p=>p>=85?['Superou a expectativa','var(--ok)']:p>=S.meta?['Alcançou a expectativa','var(--ac2)']:p>=50?['Quase lá','var(--am)']:['Precisa de reforço','var(--er)'];
 const rows=Object.entries(by).map(([t,l])=>{const o=l.filter(x=>x.st==='ok').length,p=Math.round(100*o/l.length),[tx,cor]=lab(p);return{t,o,n:l.length,p,tx,cor}}).sort((a,b)=>a.p-b.p);
 view(`<h1>Resultado da análise</h1><p class="mu">${it.length} questões analisadas. Meta de cada tema: ${S.meta}%.</p><div class="grid g2">${rows.map(r=>`<div class="card tint" style="--c:${TM[r.t].cor}"><h3>${esc(TM[r.t].nome)}</h3><div class="bar"><i style="width:${r.p}%;--c:${r.cor}"></i></div><p style="margin:8px 0 2px"><b>${r.p}%</b> (${r.o} de ${r.n}) · <span class="chip" style="--c:${r.cor}">${r.tx}</span></p><a class="btn sm" href="#/estudar/${r.t}">${r.p<S.meta?'Reforçar este tema':'Aprofundar'}</a></div>`).join('')}</div><p style="margin-top:16px"><a class="btn" href="#/inicio">Voltar ao painel</a></p>`)}

/* ---------- edital ---------- */
function edital(){const e=ed();view(`<h1>Edital</h1><p class="mu">Cole o conteúdo programático de matemática ou envie o arquivo (PDF, DOCX ou TXT). A trilha passa a priorizar os temas que o edital cobra.</p>
 <div class="card"><label>Nome do concurso</label><input id="en" placeholder="Ex.: Prefeitura de Linhares, Professor de Matemática"><label>Conteúdo programático</label><textarea id="et" rows="7" placeholder="Cole aqui o texto do edital…"></textarea><div class="row" style="margin-top:10px"><input type="file" id="ef" accept=".pdf,.docx,.txt" class="grow"><button class="btn" data-act="edsalvar">Analisar e salvar</button></div></div>
 ${S.editais.map(x=>`<div class="card" style="margin-top:14px;${x.id===S.ativo?'outline:3px solid var(--ac)':''}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(x.nome)}</h3><span class="row"><button class="btn ${x.id===S.ativo?'alt':''} sm" data-act="edativar" data-id="${x.id}">${x.id===S.ativo?'Desativar':'Ativar'}</button><button class="btn alt sm" data-act="edapagar" data-id="${x.id}">Apagar</button></span></div>${TOP.filter(t=>x.pesos[t.id]).sort((a,b)=>x.pesos[b.id]-x.pesos[a.id]).map(t=>`<div class="row" style="margin-top:8px"><span style="width:220px;max-width:55%" class="sm">${esc(t.nome)}</span><div class="bar grow"><i style="width:${x.pesos[t.id]*33.3}%;--c:${t.cor}"></i></div></div>`).join('')||'<p class="mu sm">Nenhum tema reconhecido neste texto.</p>'}</div>`).join('')}`)}
async function edSalvar(){let txt=$('#et').value;const f=$('#ef').files[0];try{if(f)txt+=' '+(await lerArquivo(f)).join(' ')}catch(e){return toast(e.message)}
 if(txt.trim().length<20)return toast('Cole o texto ou escolha um arquivo.');const p=pesosDe(txt),x={id:'e'+Date.now(),nome:$('#en').value.trim()||'Edital sem nome',pesos:p};S.editais.push(x);S.ativo=x.id;save();toast('Edital ativado. A trilha foi reorganizada.');edital()}

/* ---------- biblioteca ---------- */
function biblioteca(){const por={};DOCS.concat(U.docs).forEach(d=>(por[d.topico]??=[]).push(d));
 view(`<h1>Biblioteca</h1><p class="mu">A base fixa do site reúne ${DOCS.length} documentos e ${BASE.length} questões. Você pode acrescentar livros e listas próprios: eles ficam apenas no seu navegador.</p>
 <div class="card tint" style="--c:var(--ro)"><h3>Importar livro ou lista</h3><p class="sm">Aceita PDF, DOCX e TXT. As questões numeradas entram no banco e são classificadas por tema.</p><div class="row"><input type="file" id="bi" accept=".pdf,.docx,.txt" multiple class="grow"><button class="btn" data-act="importar">Importar</button></div><div id="bs" class="sm mu" style="margin-top:8px"></div></div>
 <h2 style="margin-top:22px">Pesquisar no conteúdo</h2><div class="row"><input id="bp" class="grow" placeholder="Palavra ou expressão"><button class="btn" data-act="bpesq">Pesquisar</button></div><div id="bres"></div>
 ${Object.entries(por).map(([t,l])=>`<h3 style="margin-top:22px">${t==='livros'?'Livros':esc(TM[t]?.nome||t)}</h3><div class="grid g2">${l.map(d=>`<div class="card" style="padding:14px"><b>${esc(d.titulo)}</b><div class="mu sm">${d.tipo==='livro'?d.paginas+' páginas':d.tipo==='resolucao'?'Resolução de referência':(d.questoes||d.n||0)+' questões'}</div>${d.tipo==='livro'||d.tipo==='resolucao'?`<button class="btn alt sm" style="margin-top:8px" data-act="ler" data-id="${d.id}">Abrir</button>`:`<a class="btn alt sm" style="margin-top:8px" href="#/banco" data-act="doc" data-id="${d.id}">Ver questões</a>`}</div>`).join('')}</div>`).join('')}`)}
async function importar(){const fs=[...$('#bi').files],bs=$('#bs');if(!fs.length)return toast('Escolha ao menos um arquivo.');
 for(const f of fs){bs.textContent=`Lendo ${f.name}…`;try{const pg=await lerArquivo(f),id='u'+Date.now().toString(36),qs=splitSeq(pg.join('\n')).map(q=>({id:`${id}-${q.n}`,doc:id,n:q.n,topico:topicOf(q.t),t:q.t,img:[]}));
  U.docs.push({id,titulo:f.name.replace(/\.\w+$/,''),tipo:'livro',topico:'livros',paginas:pg.length,n:qs.length});U.pages[id]=pg;U.qs.push(...qs);TK=null;bs.textContent=`${f.name}: ${qs.length} questões reconhecidas.`}catch(e){bs.textContent=e.message}}
 await kvSet('user',U);toast('Importação concluída.');biblioteca()}
async function pesquisar(){const tk=norm($('#bp').value).split(/\s+/).filter(Boolean);if(!tk.length)return;const out=[];
 for(const q of bank()){if(tk.every(w=>norm(q.t).includes(w))){out.push(`<div class="card" style="margin-top:8px;padding:14px">${chip(q.topico)} <span class="q sm">${esc(q.t.slice(0,260))}</span></div>`);if(out.length>=15)break}}
 $('#bres').innerHTML=out.join('')||'<p class="mu">Nada encontrado.</p>'}
async function abrirDoc(id){const d=DOCS.find(x=>x.id===id)||U.docs.find(x=>x.id===id);if(!d)return;
 if(d.tipo==='resolucao')return modal(`<h3>${esc(d.titulo)}</h3><div class="q sm">${esc(d.texto)}…</div>`);
 let pg=U.pages[id];if(!pg){try{pg=await(await fetch(`data/livro-${id}.json`)).json()}catch{return toast('Não consegui abrir este livro.')}}
 let i=0;const m=modal(`<h3>${esc(d.titulo)}</h3><div id="lv" class="q sm"></div><div class="row"><button class="btn alt sm" id="lp">Anterior</button><span id="ln" class="mu sm"></span><button class="btn alt sm" id="lq">Próxima</button></div>`);
 const r=()=>{$('#lv',m).textContent=pg[i]||'(página sem texto)';$('#ln',m).textContent=`Página ${i+1} de ${pg.length}`};$('#lp',m).onclick=()=>{i=Math.max(0,i-1);r()};$('#lq',m).onclick=()=>{i=Math.min(pg.length-1,i+1);r()};r()}

/* ---------- figuras ---------- */
let fg={t:'',n:24};
function figuras(){const L=BASE.filter(q=>q.img?.length&&(!fg.t||q.topico===fg.t));
 view(`<h1>Figuras</h1><div class="grid g2"><div class="card"><h3>Gráfico de função</h3><label>y =</label><input id="fx" value="x^2 - 4"><div class="row"><div class="grow"><label>x mínimo</label><input id="fa" type="number" value="-6"></div><div class="grow"><label>x máximo</label><input id="fb" type="number" value="6"></div></div><div class="row" style="margin-top:10px"><button class="btn" data-act="plot">Desenhar</button><button class="btn alt" data-act="svg">Baixar SVG</button><button class="btn alt" data-act="png">Baixar PNG</button></div><p class="sm mu">Aceita + − * / ^ ( ), sin, cos, tan, sqrt, abs, log, exp e pi.</p></div>
 <div class="card"><h3>Triângulo retângulo</h3><div class="row"><div class="grow"><label>Cateto a</label><input id="ta" type="number" value="3"></div><div class="grow"><label>Cateto b</label><input id="tb" type="number" value="4"></div></div><div class="row" style="margin-top:10px"><button class="btn" data-act="tri">Desenhar</button><button class="btn alt" data-act="svg">Baixar SVG</button></div></div></div>
 <div class="card" style="margin-top:16px;text-align:center" id="fig"></div>
 <h2 style="margin-top:24px">Figuras da base (${L.length})</h2><div class="row" style="margin-bottom:12px"><div style="min-width:240px">${tsel('gt',1)}</div></div><div class="gal">${L.slice(0,fg.n).map(q=>`<figure><img loading="lazy" src="assets/img/${q.img[0]}" alt="Figura de ${esc(TM[q.topico].nome)}"><button class="btn alt sm" style="margin-top:6px" data-act="vq" data-id="${q.id}">Ver questão</button></figure>`).join('')}</div>${L.length>fg.n?'<p style="text-align:center"><button class="btn alt" data-act="mais">Mostrar mais</button></p>':''}`);
 $('#gt').value=fg.t;$('#gt').onchange=e=>{fg={t:e.target.value,n:24};figuras()};plot()}
function plot(){let e=$('#fx').value.trim(),a=+$('#fa').value,b=+$('#fb').value;const out=$('#fig');
 if(!/^[0-9x+\-*/^().,\sA-Za-z]*$/.test(e)||!(b>a))return out.innerHTML='<p class="mu">Confira a expressão e o intervalo.</p>';
 let f;try{e=e.replace(/\^/g,'**').replace(/\b(sin|cos|tan|sqrt|abs|log|exp)\b/g,'Math.$1').replace(/\bpi\b/g,'Math.PI');if(/[A-Za-z]/.test(e.replace(/Math\.(sin|cos|tan|sqrt|abs|log|exp|PI)/g,'').replace(/\bx\b/g,'')))throw 0;f=new Function('x','return '+e)}catch{return out.innerHTML='<p class="mu">Não entendi a expressão.</p>'}
 const N=400,pts=[];for(let i=0;i<=N;i++){const x=a+(b-a)*i/N,y=f(x);if(isFinite(y))pts.push([x,y])}if(!pts.length)return out.innerHTML='<p class="mu">Sem valores reais nesse intervalo.</p>';
 let lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));if(hi-lo<1e-9){lo-=1;hi+=1}const pd=(hi-lo)*.1;lo-=pd;hi+=pd;const W=640,H=380,X=x=>40+(x-a)/(b-a)*(W-60),Y=y=>H-30-(y-lo)/(hi-lo)*(H-50);
 let g='';for(let i=0;i<=8;i++){const gx=a+(b-a)*i/8,gy=lo+(hi-lo)*i/8;g+=`<line x1="${X(gx)}" x2="${X(gx)}" y1="20" y2="${H-30}" stroke="#d9d2c4"/><line x1="40" x2="${W-20}" y1="${Y(gy)}" y2="${Y(gy)}" stroke="#d9d2c4"/><text x="${X(gx)}" y="${H-12}" font-size="11" text-anchor="middle" fill="#6b6678">${+gx.toFixed(2)}</text><text x="34" y="${Y(gy)+4}" font-size="11" text-anchor="end" fill="#6b6678">${+gy.toFixed(2)}</text>`}
 const ax=(a<=0&&b>=0?`<line x1="${X(0)}" x2="${X(0)}" y1="20" y2="${H-30}" stroke="#7b7687" stroke-width="1.6"/>`:'')+(lo<=0&&hi>=0?`<line x1="40" x2="${W-20}" y1="${Y(0)}" y2="${Y(0)}" stroke="#7b7687" stroke-width="1.6"/>`:'');
 out.innerHTML=`<svg id="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="max-width:100%;background:#fffdf9;border-radius:12px"><rect width="${W}" height="${H}" fill="#fffdf9"/>${g}${ax}<path d="M${pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="#6f9fd0" stroke-width="3" stroke-linejoin="round"/><text x="${W/2}" y="14" font-size="13" text-anchor="middle" fill="#3b3846">y = ${esc($('#fx').value)}</text></svg>`}
function tri(){const a=+$('#ta').value,b=+$('#tb').value;if(!(a>0&&b>0))return;const c=Math.hypot(a,b),k=260/Math.max(a,b),w=b*k,h=a*k;
 $('#fig').innerHTML=`<svg id="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w+120} ${h+90}" style="max-width:100%;background:#fffdf9;border-radius:12px"><rect width="100%" height="100%" fill="#fffdf9"/><polygon points="50,${h+30} ${50+w},${h+30} 50,30" fill="#cfe3f5" stroke="#6f9fd0" stroke-width="3"/><rect x="50" y="${h+10}" width="20" height="20" fill="none" stroke="#6b6678"/><g font-size="15" fill="#3b3846" text-anchor="middle"><text x="${50+w/2}" y="${h+58}">b = ${b}</text><text x="22" y="${30+h/2}">a = ${a}</text><text x="${60+w/2}" y="${25+h/2-8}" transform="rotate(${(Math.atan2(h,-w)*180/Math.PI+180).toFixed(1)} ${60+w/2} ${25+h/2-8})">c = ${+c.toFixed(3)}</text></g></svg>`}
function baixarSvg(){const s=$('#svg');if(!s)return toast('Desenhe uma figura primeiro.');dl('figura.svg',new Blob([s.outerHTML],{type:'image/svg+xml'}))}
function baixarPng(){const s=$('#svg');if(!s)return toast('Desenhe uma figura primeiro.');const im=new Image(),u=URL.createObjectURL(new Blob([s.outerHTML],{type:'image/svg+xml'}));im.onload=()=>{const c=document.createElement('canvas');c.width=1280;c.height=im.height/im.width*1280;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>dl('figura.png',b));URL.revokeObjectURL(u)};im.src=u}

/* ---------- backup ---------- */
async function backup(){const sn=(await kvGet('snap'))||[];
 view(`<h1>Backup</h1><p class="mu">Seus dados (progresso, editais, provas, livros importados) ficam neste navegador. Guarde uma cópia em arquivo de vez em quando, principalmente antes de limpar o histórico ou trocar de computador.</p>
 <div class="grid g2"><div class="card tint" style="--c:var(--ac2)"><h3>Salvar cópia</h3><p class="sm">${S.bk?'Último backup: '+new Date(S.bk).toLocaleString('pt-BR'):'Nenhum backup feito ainda.'}</p><button class="btn" data-act="bkexp">Baixar backup (.json)</button></div>
 <div class="card tint" style="--c:var(--pe)"><h3>Restaurar cópia</h3><p class="sm">Substitui os dados atuais pelos do arquivo escolhido.</p><div class="row"><input type="file" id="bki" accept=".json" class="grow"><button class="btn alt" data-act="bkimp">Restaurar</button></div></div></div>
 <div class="card" style="margin-top:16px"><h3>Cópias automáticas do navegador</h3><p class="sm mu">A cada 10 exercícios o site guarda um ponto de restauração (as 5 últimas).</p>${sn.map((s,i)=>`<div class="row" style="margin:6px 0"><span class="grow sm">${new Date(s.d).toLocaleString('pt-BR')} · ${s.state.hist.length} exercícios</span><button class="btn alt sm" data-act="bksnap" data-i="${i}">Restaurar</button></div>`).join('')||'<p class="sm mu">Ainda não há pontos de restauração.</p>'}</div>`)}

/* ---------- sobre ---------- */
function sobre(){view(`<section class="hero"><h1>Sobre o autor</h1><p>Este site foi idealizado e criado pelo <b>Professor Esmael</b>, para que professores de Matemática estudem com método, recebam correção e acompanhem a própria evolução com calma e clareza.</p><div class="row"><a class="btn" href="https://instagram.com/esmaelssz" target="_blank" rel="noopener">Instagram @esmaelssz</a><a class="btn alt" href="https://github.com/Projetos-Professor-Esmael" target="_blank" rel="noopener">GitHub Projetos-Professor-Esmael</a></div></section>
 <div class="grid g2"><div class="card tint" style="--c:var(--la)"><h2>A proposta</h2><p>Dominar a matemática de verdade passa por entender o porquê de cada passo, praticar com regularidade e ser cobrado pelas respostas. Por isso cada tema tem uma explicação curta, exercícios com correção imediata e um banco de questões vindo de livros e listas reais.</p></div>
 <div class="card tint" style="--c:var(--ac2)"><h2>Privacidade</h2><p>Não há cadastro nem servidor. Progresso, fotos analisadas e livros importados permanecem no seu navegador. O backup é um arquivo seu.</p></div>
 <div class="card tint" style="--c:var(--pe)"><h2>Direitos reservados</h2><p>© 2026 Professor Esmael. Todos os direitos reservados. O nome, a identidade do projeto, os textos das lições e a organização da trilha pertencem ao autor.</p></div>
 <div class="card tint" style="--c:var(--ro)"><h2>Licenças</h2><p>O código-fonte é distribuído sob a <b>licença MIT</b> (arquivo LICENSE do repositório). Os livros, listas e provas da base pertencem aos seus respectivos autores e editoras e são usados com finalidade educacional. Obras com direitos reservados só devem ser importadas para uso pessoal.</p></div></div>
 <div class="card" style="margin-top:16px"><h2>Tecnologias</h2><p class="sm">HTML, CSS e JavaScript modernos (módulos ES, variáveis CSS, color-mix), IndexedDB e localStorage, leitura de texto em imagens com Tesseract.js, leitura de PDF com PDF.js e DOCX com Mammoth, gráficos em SVG e publicação via GitHub Pages.</p></div>`)}

/* ---------- ações ---------- */
const A={
 fechar:b=>b.closest('.modal').remove(),
 nome:()=>{S.nome=$('#nome').value.trim();save();inicio()},
 conf:()=>{const v=$('#resp').value;if(!v.trim())return toast('Digite uma resposta ou toque em “Não sei”.');ses.res=conferir(v,ses.q.a);ses.done=true;ses.n++;ses.ok+=ses.res?1:0;rec(ses.t,ses.res);sess()},
 nao:()=>{ses.res=false;ses.done=true;ses.n++;rec(ses.t,false);sess()},
 prox:()=>{ses.q=gerar(ses.t);ses.done=false;sess()},
 auto:b=>{rec(TM[bank().find(q=>q.id===b.dataset.id)?.topico]?.id||ses.t,b.dataset.v==='1','banco');b.closest('.card').style.opacity=.5;$$('[data-act=auto]',b.closest('.card')).forEach(x=>x.disabled=true);toast('Registrado.')},
 bbuscar:()=>{bf.q=$('#bq').value;bf.p=0;banco()},pg:b=>{bf.p+=+b.dataset.d;banco()},
 cart:b=>{const i=S.cart.indexOf(b.dataset.id);i<0?S.cart.push(b.dataset.id):S.cart.splice(i,1);save();location.hash.startsWith('#/prova')?prova():banco()},
 esconder:b=>{S.hide.push(b.dataset.id);save();banco()},
 sortear:()=>{const t=$('#xt').value,n=+$('#xn').value||5,L=bank().filter(q=>q.topico===t&&!S.cart.includes(q.id)).sort(()=>Math.random()-.5).slice(0,n);S.cart.push(...L.map(q=>q.id));save();prova()},
 gerar:()=>{const t=$('#xt').value,n=+$('#xn').value||5;for(let i=0;i<n;i++)S.gen.push(gerar(t));save();prova()},
 limpar:()=>{S.cart=[];S.gen=[];save();prova()},imprimir:()=>print(),
 ler:b=>b.dataset.id?abrirDoc(b.dataset.id):lerFoto(),analisar,
 st:b=>{FT.itens[b.dataset.i].st=b.dataset.v;const c=b.closest('.card');c.style.outline='3px solid '+({ok:'var(--ok)',pt:'var(--am)',no:'var(--er)'}[b.dataset.v])},concluir,
 edsalvar:edSalvar,edativar:b=>{S.ativo=S.ativo===b.dataset.id?null:b.dataset.id;save();edital()},edapagar:b=>{S.editais=S.editais.filter(x=>x.id!==b.dataset.id);if(S.ativo===b.dataset.id)S.ativo=null;save();edital()},
 importar,bpesq:pesquisar,doc:b=>{bf={t:'',q:'',p:0};const d=DOCS.find(x=>x.id===b.dataset.id);bf.t=d?.topico||''},
 plot,tri,svg:baixarSvg,png:baixarPng,mais:()=>{fg.n+=24;figuras()},vq:b=>{const q=BASE.find(x=>x.id===b.dataset.id);modal(chip(q.topico)+'<div style="margin-top:8px">'+qHtml(q)+'</div>')},
 bkexp:()=>{S.bk=new Date().toISOString();save();dl(`backup-mestre-matematica-${today()}.json`,new Blob([JSON.stringify({app:'mestre-matematica',versao:1,data:S.bk,state:S,user:U})],{type:'application/json'}));backup()},
 bkimp:async()=>{const f=$('#bki').files[0];if(!f)return toast('Escolha o arquivo de backup.');try{const j=JSON.parse(await f.text());if(j.app!=='mestre-matematica')throw 0;S={...DEF,...j.state};U=j.user||U;save();await kvSet('user',U);TK=null;toast('Backup restaurado.');inicio()}catch{toast('Arquivo inválido.')}},
 bksnap:async b=>{const l=await kvGet('snap');S={...DEF,...l[b.dataset.i].state};save();toast('Ponto restaurado.');inicio()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&A[b.dataset.act])A[b.dataset.act](b,e)});

/* ---------- início ---------- */
$('#tema').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('pe.theme',t)}catch{}$('#tema').textContent=t==='dark'?'☀️':'🌙'};
$('#tema').textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';
(async()=>{try{[TOP,BASE,DOCS]=await Promise.all(['topicos','questoes','docs'].map(f=>fetch(`data/${f}.json`).then(r=>r.json())));TOP.forEach(t=>TM[t.id]=t);U=(await kvGet('user'))||U;
 TOP.forEach(t=>{});addEventListener('hashchange',route);route()}catch(e){view(`<div class="card"><h2>Não foi possível carregar a base</h2><p>Abra o site por um servidor (GitHub Pages ou <code>python3 -m http.server</code>); arquivos abertos direto do disco não carregam os dados.</p></div>`)}})();
