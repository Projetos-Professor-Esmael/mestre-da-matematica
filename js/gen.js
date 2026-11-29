// Gerador de exercícios com gabarito exato (a resposta é calculada, nunca estimada).
const r=(a,b)=>Math.floor(Math.random()*(b-a+1))+a, pick=a=>a[r(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a), lcm=(a,b)=>a/gcd(a,b)*b;
const fr=(n,d)=>{const g=gcd(n,d);return d/g===1?`${n/g}`:`${n/g}/${d/g}`};
const fact=n=>n<2?1:n*fact(n-1), Cm=(n,k)=>fact(n)/(fact(k)*fact(n-k)), Ar=(n,k)=>fact(n)/fact(n-k);
const sg=n=>n<0?`− ${-n}`:`+ ${n}`, TR=[[3,4,5],[5,12,13],[8,15,17],[6,8,10],[7,24,25],[9,12,15]];
const mk=(q,a,sol,show)=>({q,a,sol,show:show??String(a)});

export const G={
aritmetica:[
 ()=>{const a=pick([4,6,8,9,10,12,15,18,20]),b=pick([6,9,14,15,16,21,24]),g=gcd(a,b),l=lcm(a,b);return mk(`Qual é o MMC entre ${a} e ${b}?`,l,`MMC = (${a} × ${b}) ÷ MDC. Como MDC(${a}, ${b}) = ${g}, temos ${a*b} ÷ ${g} = ${l}.`)},
 ()=>{const g=pick([3,4,5,6,7]),a=g*r(2,6),b=g*r(7,12);const d=gcd(a,b);return mk(`Qual é o MDC entre ${a} e ${b}?`,d,`Fatorando ou usando divisões sucessivas, o maior divisor comum de ${a} e ${b} é ${d}.`)},
 ()=>{const a=r(-9,9),b=r(-8,8),c=r(2,7);return mk(`Calcule: (${a}) − (${b}) × ${c}`,a-b*c,`Primeiro a multiplicação: ${b} × ${c} = ${b*c}. Depois a subtração: ${a} − (${b*c}) = ${a-b*c}.`)}],
fracoes:[
 ()=>{const d1=pick([2,3,4,5,6]),d2=pick([3,4,5,8,9]),n1=r(1,d1+2),n2=r(1,d2+2),N=n1*d2+n2*d1,D=d1*d2;return mk(`Some ${n1}/${d1} + ${n2}/${d2}. Escreva a fração simplificada (ex.: 7/12) ou o número inteiro.`,N/D,`Denominador comum ${D}: (${n1}×${d2} + ${n2}×${d1})/${D} = ${N}/${D} = ${fr(N,D)}.`,fr(N,D))},
 ()=>{const d=pick([3,4,5,6,8]),n=r(1,d-1),k=r(2,9);return mk(`Quanto é ${n}/${d} de ${d*k}?`,n*k,`Divida ${d*k} em ${d} partes iguais (${k} cada) e tome ${n}: ${n} × ${k} = ${n*k}.`)}],
unidades:[
 ()=>{const x=r(2,40)/2;return mk(`Converta ${x} km para metros.`,x*1000,`1 km = 1000 m, então ${x} × 1000 = ${x*1000} m.`)},
 ()=>{const h=r(2,9)/2;return mk(`Quantos minutos há em ${h} horas?`,h*60,`1 h = 60 min, logo ${h} × 60 = ${h*60} min.`)},
 ()=>{const x=r(2,9);return mk(`Quantos centímetros quadrados (cm²) há em ${x} m²?`,x*10000,`1 m² = 100 cm × 100 cm = 10 000 cm². Então ${x} × 10 000 = ${x*10000}.`)}],
algebra:[
 ()=>{const a=r(2,9),x=r(-6,9),b=r(-9,12),c=a*x+b;return mk(`Resolva ${a}x ${sg(b)} = ${c}. Qual é o valor de x?`,x,`Passe ${b} para o outro lado: ${a}x = ${c-b}. Divida por ${a}: x = ${x}.`)},
 ()=>{let p=r(-6,8),q=r(-6,8);if(p===q)q+=3;return mk(`Qual é a maior raiz de x² ${sg(-(p+q))}x ${sg(p*q)} = 0?`,Math.max(p,q),`Soma das raízes = ${p+q} e produto = ${p*q}. As raízes são ${p} e ${q}; a maior é ${Math.max(p,q)}.`)},
 ()=>{const a1=r(-5,10),d=r(2,7),n=r(8,20);return mk(`Em uma PA com primeiro termo ${a1} e razão ${d}, qual é o ${n}º termo?`,a1+(n-1)*d,`aₙ = a₁ + (n − 1)·r = ${a1} + ${n-1}×${d} = ${a1+(n-1)*d}.`)},
 ()=>{const a=r(2,9);return mk(`No desenvolvimento de (x + ${a})², qual é o coeficiente de x?`,2*a,`(x + ${a})² = x² + 2·${a}·x + ${a*a}. O coeficiente de x é ${2*a}.`)}],
funcoes:[
 ()=>{const a=r(2,7),b=r(-9,9),k=r(-4,6);return mk(`Se f(x) = ${a}x ${sg(b)}, quanto vale f(${k})?`,a*k+b,`f(${k}) = ${a}×(${k}) ${sg(b)} = ${a*k+b}.`)},
 ()=>{const a=r(2,6),x0=r(-7,8);return mk(`Qual é o zero da função f(x) = ${a}x ${sg(-a*x0)}?`,x0,`O zero é onde f(x) = 0: ${a}x = ${a*x0}, logo x = ${x0}.`)},
 ()=>{const p=r(1,8),q=r(-5,9);return mk(`Qual é a abscissa do vértice da parábola y = x² − ${2*p}x ${sg(q)}?`,p,`xᵥ = −b/(2a) = ${2*p}/2 = ${p}.`)}],
geoplana:[
 ()=>{const [a,b,c]=pick(TR),k=pick([1,1,2]);return mk(`Os catetos de um triângulo retângulo medem ${a*k} e ${b*k}. Quanto mede a hipotenusa?`,c*k,`Pitágoras: h² = ${a*k}² + ${b*k}² = ${(a*a+b*b)*k*k}, então h = ${c*k}.`)},
 ()=>{const n=r(5,12);return mk(`Qual é a soma dos ângulos internos de um polígono convexo de ${n} lados (em graus)?`,(n-2)*180,`S = (n − 2) × 180° = ${n-2} × 180° = ${(n-2)*180}°.`)},
 ()=>{const b=r(3,8)*2,B=b+2*r(1,5),h=r(2,9);return mk(`Calcule a área de um trapézio com bases ${B} e ${b} e altura ${h}.`,(B+b)*h/2,`A = (B + b)·h/2 = (${B} + ${b})·${h}/2 = ${(B+b)*h/2}.`)},
 ()=>{const a=r(20,80);return mk(`Qual é o suplemento de um ângulo de ${a}°? (em graus)`,180-a,`Suplementares somam 180°: 180° − ${a}° = ${180-a}°.`)}],
geoesp:[
 ()=>{const [a,b,c]=pick(TR.slice(0,5)),x1=r(-3,4),y1=r(-3,4);return mk(`Qual é a distância entre A(${x1}, ${y1}) e B(${x1+a}, ${y1+b})?`,c,`d = √(Δx² + Δy²) = √(${a}² + ${b}²) = √${a*a+b*b} = ${c}.`)},
 ()=>{const a=r(2,9),b=r(2,8),c=r(2,7);return mk(`Qual é o volume de um paralelepípedo de arestas ${a}, ${b} e ${c}?`,a*b*c,`V = a·b·c = ${a}×${b}×${c} = ${a*b*c}.`)}],
trigo:[
 ()=>{const [a,b,c]=pick(TR.slice(0,5));return mk(`Em um triângulo retângulo de catetos ${a} e ${b} (hipotenusa ${c}), qual é o seno do ângulo oposto ao cateto ${a}? Responda em fração.`,a/c,`sen = cateto oposto / hipotenusa = ${a}/${c}${gcd(a,c)>1?' = '+fr(a,c):''}.`,fr(a,c))},
 ()=>{const [a,b,c]=pick(TR.slice(0,4));return mk(`Se sen x = ${fr(a,c)} e x é agudo, qual é o valor de cos x? Responda em fração.`,b/c,`sen²x + cos²x = 1, então cos²x = 1 − (${fr(a,c)})² e cos x = ${fr(b,c)}.`,fr(b,c))}],
matrizes:[
 ()=>{const a=r(-4,7),b=r(-4,7),c=r(-4,7),d=r(-4,7);return mk(`Calcule o determinante da matriz [[${a}, ${b}], [${c}, ${d}]].`,a*d-b*c,`det = a·d − b·c = (${a})(${d}) − (${b})(${c}) = ${a*d-b*c}.`)},
 ()=>{const a=r(1,6),e=r(1,6),i=r(1,6);return mk(`Qual é o traço (soma da diagonal principal) da matriz 3×3 cuja diagonal é ${a}, ${e} e ${i}?`,a+e+i,`Traço = ${a} + ${e} + ${i} = ${a+e+i}.`)}],
contagem:[
 ()=>{const n=r(5,9),k=r(2,4);return mk(`Quantas comissões de ${k} pessoas podem ser formadas com ${n} candidatos?`,Cm(n,k),`C(${n},${k}) = ${n}! / (${k}!·${n-k}!) = ${Cm(n,k)}.`)},
 ()=>{const n=r(4,7);return mk(`De quantas maneiras ${n} pessoas podem se sentar em fila?`,fact(n),`Permutação: ${n}! = ${fact(n)}.`)},
 ()=>{const v=r(2,6),t=v+r(3,9);return mk(`Uma urna tem ${v} bolas vermelhas em um total de ${t}. Qual é a probabilidade de sortear uma vermelha? Responda em fração.`,v/t,`P = favoráveis/total = ${v}/${t}${gcd(v,t)>1?' = '+fr(v,t):''}.`,fr(v,t))}],
estatistica:[
 ()=>{const v=[r(4,10),r(4,10),r(4,10),r(4,10)],s=v.reduce((x,y)=>x+y);const last=5*r(6,8)-s;if(last<1)return G.estatistica[0]();v.push(last);return mk(`Qual é a média aritmética de ${v.join(', ')}?`,(s+last)/5,`Soma = ${s+last}; dividindo por 5, a média é ${(s+last)/5}.`)},
 ()=>{const v=Array.from({length:5},()=>r(1,30));const s=[...v].sort((a,b)=>a-b);return mk(`Qual é a mediana de ${v.join(', ')}?`,s[2],`Em ordem crescente: ${s.join(', ')}. O termo central é ${s[2]}.`)}],
financeira:[
 ()=>{const C=r(1,9)*1000,i=pick([2,3,4,5]),t=r(2,12);return mk(`Qual é o juro simples de R$ ${C} a ${i}% ao mês durante ${t} meses? (em reais)`,C*i*t/100,`J = C·i·t = ${C} × ${i/100} × ${t} = R$ ${C*i*t/100}.`)},
 ()=>{const P=r(2,9)*100,p=pick([10,15,20,25,30]);return mk(`Um produto de R$ ${P} teve aumento de ${p}%. Qual é o novo preço? (em reais)`,P*(1+p/100),`Novo preço = ${P} × ${1+p/100} = R$ ${P*(1+p/100)}.`)}]};
G.concursos=Object.values(G).flat();

export const gerar=t=>pick(G[t]||G.aritmetica)();
export function parse(s){s=String(s).trim().toLowerCase().replace(/^[a-z]\s*=\s*/,'').replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/%|°|r\$/g,'');
 if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');s=s.replace(/,/g,'.');
 const m=s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);if(m)return +m[1]/+m[2];
 return s===''?NaN:Number(s)}
export const conferir=(inp,a)=>{const v=parse(inp);return isFinite(v)&&Math.abs(v-a)<=Math.max(1e-6*Math.abs(a),0.004)};
