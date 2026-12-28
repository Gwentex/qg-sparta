// Bouton « Gros texte » : lettres plus grandes et couleurs plus contrastées. Le choix est gardé sur l'appareil.
// Les tailles en px des styles du site sont agrandies ici : rien à changer dans les styles quand on en ajoute.
(()=>{
const KEY='qg-gros',root=document.documentElement;
// Cartes et plans : leurs étiquettes ont une place fixe, on n'y touche pas
const SKIP=/leaflet|\bsvg\b|\btext\b|\.bld|\.casque|h1/;
const big=v=>v<=20?Math.max(18,Math.round(v*1.35)):v<=30?Math.round(v*1.2):v;
let done=[],on=false;
try{on=localStorage.getItem(KEY)==='1'}catch{}
function each(rules,f){for(const r of rules){if(r.style&&r.selectorText)f(r);if(r.cssRules&&r.cssRules.length)each(r.cssRules,f)}}
function sizes(){for(const s of document.styleSheets){if(s.ownerNode&&(s.ownerNode.id==='gtCss'||s.ownerNode.dataset.gt))continue;let R;try{R=s.cssRules}catch{continue}
 if(s.ownerNode)s.ownerNode.dataset.gt='1';
 each(R,r=>{if(SKIP.test(r.selectorText))return;const o=r.style.fontSize,m=/^([\d.]+)px$/.exec(o);if(!m)return;const n=big(+m[1]);if(n===+m[1])return;
  done.push([r,o,r.style.getPropertyPriority('font-size')]);r.style.setProperty('font-size',n+'px',r.style.getPropertyPriority('font-size'))})}}
function undo(){for(const [r,o,p] of done)r.style.setProperty('font-size',o,p);done=[];document.querySelectorAll('[data-gt]').forEach(n=>delete n.dataset.gt)}
const css=document.createElement('style');css.id='gtCss';css.textContent=`
.gtbtn{min-height:48px;padding:8px 18px;font-size:18px;font-weight:700;color:#fff;background:#0b131b;border:2px solid #ffde46;border-radius:10px;cursor:pointer}
.gtbtn[aria-pressed=true]{background:#ffde46;color:#000}
.gtbtn:focus-visible{outline:4px solid #fff;outline-offset:2px}
.top .gtbtn{border-width:1px;border-color:rgba(170,200,225,.3);background:transparent;color:#c4d6e4;border-radius:6px;font-weight:600}.top .gtbtn[aria-pressed=true]{background:#ffde46;color:#000}.gbox .gtbtn{display:block;width:calc(100% - 56px);margin:0 0 16px}
html.gros{--mute:#fff;--ink:#fff;--line:rgba(255,255,255,.55);--glass:#0b141d;--glass2:#152536;--gold:#ffb066;--brass:#ffd98a;--sky:#a9deff;--bg:#060c12}
html.gros body{line-height:1.6;letter-spacing:.01em}
html.gros .pldlg{background:#060c12;border:2px solid #fff}
html.gros .pldlg{width:min(860px,96vw)}
html.gros .plgrid{grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))}
html.gros .sbl{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}html.gros .sbl span{grid-row:1;grid-column:1/-1;text-align:center;color:#fff}html.gros .sbl b:last-child{text-align:right}
html.gros :focus-visible{outline:4px solid #ffde46;outline-offset:2px}
html.gros a:not(.homeln):not(nav a){text-decoration-thickness:2px}
`;
document.head.appendChild(css);
const btns=()=>document.querySelectorAll('.gtbtn');
function paint(){root.classList.toggle('gros',on);on?sizes():undo();btns().forEach(b=>b.setAttribute('aria-pressed',on))}
function make(){const b=document.createElement('button');b.type='button';b.className='gtbtn';b.textContent='Gros texte';b.setAttribute('aria-pressed',on);b.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch{}paint()});return b}
function place(){const l=document.getElementById('langs');if(l&&!l.parentElement.querySelector('.gtbtn'))l.after(make());
 // écran d'entrée du site
 document.querySelectorAll('.gbox').forEach(g=>{if(!g.querySelector('.gtbtn'))g.prepend(make())})}
place();paint();
let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;place();if(on)sizes()})}).observe(document.documentElement,{childList:true,subtree:true});
})();
