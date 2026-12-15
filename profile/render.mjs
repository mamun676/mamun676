import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url)), root=join(dir,'..');
const cfg=JSON.parse(readFileSync(join(dir,'config.json')));
const getJSON=p=>existsSync(p)?JSON.parse(readFileSync(p)):null;
const d=getJSON(join(dir,'data/github.json'));
const pixels=getJSON(join(dir,'data/avatar.json'));
const themes={dark:{bg:'#101323',border:'#30334c',text:'#f4f3ff',muted:'#aeb2cb',empty:'#20253d',levels:['#20253d','#47346c','#7148ac','#b878ad','#ff9a45']},light:{bg:'#f7f5ff',border:'#ddd5ef',text:'#24213a',muted:'#615c78',empty:'#e8e2f5',levels:['#e8e2f5','#d4c1ed','#a881dd','#9352a5','#bd510e']}};
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const glyph={M:['10001','11011','10101','10101','10001','10001','10001'],A:['01110','10001','10001','11111','10001','10001','10001'],U:['10001','10001','10001','10001','10001','10001','01110'],N:['10001','11001','10101','10011','10001','10001','10001']};
const cards=[];mkdirSync(join(dir,'cards'),{recursive:true});
const record=(id,w,h,alt,draw,url)=>cards.push({id,w,h,alt,draw,url});
function text(x,y,s,size=24,color='var(--fg)',weight=400){return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${esc(s)}</text>`}
function square(x,y,size,fill,delay=0,animate=true){return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${Math.max(1,size*.17)}" fill="${fill}"${animate?` class="pop" style="animation-delay:${delay.toFixed(2)}s"`:''}/>`}
function title(s,sub){return text(30,43,s,25,'var(--accent)',700)+(sub?text(30,70,sub,15,'var(--muted)'):'')}
record('header',1280,390,'Mamun — founder, developer and AWS student community lead',t=>{
 let out='';const cell=7.6;for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const lum=pixels?.[y*40+x]; const idx=Number.isFinite(lum)?Math.max(0,Math.min(4,Math.round((t===themes.dark?255-lum:lum)/255*4))):((x+y)%9===0?2:0);
  out+=square(37+x*8,34+y*8,cell,t.levels[idx],(x+y)*.012,idx>0);
 }
 if(!pixels)out+=text(107,216,'M',100,'var(--accent)',700);
 for(let i=0;i<cfg.name.length;i++){
  const g=glyph[cfg.name[i]];if(!g)continue;g.forEach((r,y)=>[...r].forEach((p,x)=>out+=square(405+i*104+x*16,77+y*16,13,p==='1'?t.levels[4]:t.empty,i*.15+x*.035,p==='1')));
 }
 return out+text(405,239,cfg.role,25,'var(--fg)',700)+text(405,282,cfg.location,22,'var(--muted)')+text(405,332,'CREATE. CONNECT. EARN.',18,'var(--accent)',700);
});
record('about',1280,250,'About Mamun',t=>title('git log --graph --oneline','CURRENT JOURNEY')+`<path d="M47 99 V213" stroke="${t.levels[2]}" stroke-width="3"/>`+cfg.about.map((s,i)=>square(39,92+i*50,16,t.levels[4],i*.2)+text(78,107+i*50,createHash('sha1').update(s).digest('hex').slice(0,7),17,'var(--accent)')+text(180,107+i*50,s,23)+(!i?text(1000,107,'HEAD → main',16,'var(--muted)'):'')).join(''));
record('stack',1280,220,'Technology stack',t=>title('Technology stack','TOOLS I BUILD WITH')+cfg.stack.map((s,i)=>`<rect x="${30+i*154}" y="92" width="142" height="96" rx="12" fill="${t.empty}" class="pop" style="animation-delay:${i*.13}s"/>`+text(40+i*154,128,s.slice(0,2).toUpperCase(),25,'var(--accent)',700)+text(40+i*154,166,s,16)).join(''));
record('stats',630,350,'GitHub statistics',t=>title('GitHub stats',d?'Yearly contributions / public non-fork repos':'Awaiting verified GitHub data')+[['Commits','commits'],['PRs','prs'],['Issues','issues'],['Stars','stars'],['Repos','repos']].map(([label,k],i)=>{const n=d?.[k], max=Math.max(1,...['commits','prs','issues','stars','repos'].map(k=>d?.[k]??0)), height=Number.isFinite(n)?Math.ceil(9*Math.log1p(n)/Math.log1p(max)):0;return Array.from({length:9},(_,j)=>square(49+i*116,255-j*17,15,j<height?t.levels[4]:t.empty,(i+j)*.045,j<height)).join('')+text(30+i*116,289,label,18,'var(--muted)')+text(30+i*116,321,n??'—',23,'var(--fg)',700)}).join(''));
record('languages',630,350,'Repository language breakdown',t=>{const all=Object.entries(d?.languages??{}).sort((a,b)=>b[1]-a[1]);const entries=all.slice(0,5);if(all.length>5)entries.push(['Other',all.slice(5).reduce((s,v)=>s+v[1],0)]);const total=entries.reduce((s,v)=>s+v[1],0);const colors=['#ed8c44','#8861d1','#4fa8ac','#d05d90','#5d82d2','#9298aa'];const shares=entries.map(([name,n])=>({name,exact:100*n/total,n:Math.floor(100*n/total)}));let rem=100-shares.reduce((s,v)=>s+v.n,0);if(total)for(const v of [...shares].sort((a,b)=>(b.exact-b.n)-(a.exact-a.n)).slice(0,rem))v.n++;const blocks=shares.flatMap((v,i)=>Array(v.n).fill(colors[i]));return title('Languages',total?'Public repository language bytes':'Awaiting verified GitHub data')+Array.from({length:100},(_,i)=>square(32+i%10*24,90+Math.floor(i/10)*24,20,blocks[i]??t.empty,i*.012,!!blocks[i])).join('')+shares.map((v,i)=>square(300,105+i*37,15,colors[i],i*.1)+text(325,118+i*37,`${v.name} ${v.n}%`,19)).join('');});
record('streak',1280,265,'GitHub contribution calendar and streak',t=>{const weeks=d?.calendar?.weeks??[];const days=weeks.flatMap(w=>w.contributionDays);let run=0,best=0,start=0,bestStart=0;days.forEach((v,i)=>{if(v.contributionCount>0){if(!run)start=i;run++;if(run>best){best=run;bestStart=start}}else run=0});let current=0;for(let i=days.length-1;i>=0;i--){if(i===days.length-1&&!days[i].contributionCount)continue;if(!days[i].contributionCount)break;current++}let index=0;let grid='';for(let x=0;x<53;x++){for(let y=0;y<7;y++){const v=weeks[x]?.contributionDays.find(v=>new Date(v.date+'T00:00:00Z').getUTCDay()===y);const n=v?.contributionCount??0;const highlight=!!v&&index>=bestStart&&index<bestStart+best;grid+=square(30+x*17,90+y*17,14,highlight?t.levels[4]:t.levels[n?Math.min(3,Math.ceil(Math.log2(n+1))):0],x*.025,!!n);if(v)index++}}return title('Contribution graph',d?'Last year • longest streak highlighted':'Awaiting verified GitHub data')+grid+text(960,105,`Total: ${d?.calendar?.totalContributions??'—'}`,21)+text(960,145,`Current: ${d?current:'—'} days`,21)+text(960,185,`Longest: ${d?best:'—'} days`,21)+text(30,240,best?`${days[bestStart].date} → ${days[bestStart+best-1].date}`:'',17,'var(--muted)');});
record('projects',1280,80,'Featured projects',()=>title('Featured projects','BUILDING IN PUBLIC'));
cfg.projects.forEach((p,i)=>record(`project-${i}`,630,155,p.name,t=>title(p.name,p.description)+square(30,111,15,t.levels[4],.2)+text(55,124,p.tag,18,'var(--muted)')+text(490,124,'OPEN →',18,'var(--accent)'),p.url));
cfg.links.forEach((p,i)=>record(`link-${i}`,305,75,p.name,t=>square(22,26,18,t.levels[4],.1)+text(56,45,p.name,22,'var(--fg)',700),p.url));
record('footer',1280,100,'Everything up-to-date',t=>text(30,40,'git push origin main',20,'var(--muted)')+Array.from({length:32},(_,i)=>square(30+i*20,57,16,t.levels[4],i*.045)).join('')+text(750,72,'✓ Everything up-to-date',23,'var(--accent)',700));
for(const c of cards)for(const [mode,t] of Object.entries(themes)){
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}" role="img" aria-label="${esc(c.alt)}"><title>${esc(c.alt)}</title><style>svg{--fg:${t.text};--muted:${t.muted};--accent:${t.levels[4]};font-family:ui-monospace,Consolas,monospace}.pop{animation:build 12s infinite;transform-box:fill-box;transform-origin:center}@keyframes build{0%{opacity:0;transform:scale(.2)}12%,86%{opacity:1;transform:scale(1)}96%,100%{opacity:0;transform:scale(.2)}}@media(prefers-reduced-motion:reduce){.pop{animation:none}}</style><rect x="1" y="1" width="${c.w-2}" height="${c.h-2}" rx="18" fill="${t.bg}" stroke="${t.border}" stroke-width="2"/>${c.draw(t)}</svg>`;
writeFileSync(join(dir,'cards',`${c.id}-${mode}.svg`),svg);
}
const picture=(c,base='profile/cards/',mode=null)=>{const width=c.w===1280?'100%':c.w===630?'49%':'23%';const image=mode?`<img src="${base}${c.id}-${mode}.svg" width="${width}" alt="${esc(c.alt)}"/>`:`<picture><source media="(prefers-color-scheme: dark)" srcset="${base}${c.id}-dark.svg"><source media="(prefers-color-scheme: light)" srcset="${base}${c.id}-light.svg"><img src="${base}${c.id}-dark.svg" width="${width}" alt="${esc(c.alt)}"/></picture>`;return c.url?`<a href="${esc(c.url)}">${image}</a>`:image};
const rows=[];for(let i=0;i<cards.length;){const n=cards[i].w===1280?1:cards[i].w===630?2:4;const group=[];while(group.length<n&&i<cards.length&&(!group.length||cards[i].w===group[0].w))group.push(cards[i++]);rows.push(group);}
const readme=rows.map(row=>`<p align="center">${row.map(c=>picture(c)).join(' ')}</p>`).join('\n\n')+'\n';
writeFileSync(join(root,'README.md'),readme);
for(const mode of Object.keys(themes))writeFileSync(join(root,`preview-${mode}.html`),`<!doctype html><meta charset="utf-8"><title>Mamun profile — ${mode}</title><style>body{max-width:900px;margin:24px auto;background:${mode==='dark'?'#0d1117':'#fff'};padding:15px}p{text-align:center}img{vertical-align:middle}</style>${rows.map(row=>`<p>${row.map(c=>picture(c,'profile/cards/',mode)).join(' ')}</p>`).join('')}`);
