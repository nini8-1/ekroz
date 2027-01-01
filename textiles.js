'use strict';
const $=id=>document.getElementById(id);
let lang='zh',study={},works=[],activeWork=null;
try{lang=localStorage.getItem('ekroz-language')==='en'?'en':'zh'}catch{}
const photo='images/textiles-2026.webp';
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function t(a,b){return lang==='en'?b:a}
function tr(o,k){return lang==='en'?(o[k+'_en']||o[k]||''):(o[k]||o[k+'_en']||'')}
function media(v){if(typeof v!=='string'||!v.trim())return '';try{if(/^https:\/\//i.test(v))return new URL(v).href;const base=new URL('.',location.href),u=new URL(v.replace(/^\//,''),base);return u.origin===base.origin&&u.pathname.startsWith(base.pathname)?u.href:''}catch{return ''}}
function image(src,alt,crop){const box=el('div','work-image');const im=el('img');im.src=media(src)||media(photo);im.alt=alt;im.loading='lazy';im.decoding='async';box.append(im);const c=String(crop||'').split(',').map(Number);if(c.length===4&&c.every(Number.isFinite)&&c[0]>=0&&c[1]>=0&&c[2]>0&&c[3]>0&&c[0]+c[2]<=941&&c[1]+c[3]<=2048){const [x,y,w,h]=c;box.classList.add('crop');box.style.aspectRatio=w+'/'+h;box.style.setProperty('--crop-ratio',String(w/h));im.style.width=941/w*100+'%';im.style.left=-x/w*100+'%';im.style.top=-y/h*100+'%'}return box}
function workImage(w){return image(w.image||photo,tr(w,'title'),w.image?'':w.crop)}
let galleryRows=2;
let galleryColumns=0;
function galleryDate(w){const d=String(w.updated_at||w.date||'');return /^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(0,10):''}
function sortedWorks(){return works.map((w,i)=>({w,i})).filter(({w})=>w.visible!==false).sort((a,b)=>Number(b.w.pinned===true)-Number(a.w.pinned===true)||galleryDate(b.w).localeCompare(galleryDate(a.w))||b.i-a.i).map(({w})=>w)}
function columns(){return Number(getComputedStyle($('works-grid')).getPropertyValue('--gallery-cols'))||4}
function renderGallery(){
 const wg=$('works-grid'),all=sortedWorks(),cols=columns(),limit=galleryRows*cols,list=all.slice(0,limit);galleryColumns=cols;wg.replaceChildren();
 for(const w of list){
  const b=el('button','work-card');b.type='button';b.setAttribute('aria-label',t('查看：','View: ')+tr(w,'title'));
  const thumb=el('div','work-thumb');thumb.append(workImage(w));if(w.pinned===true)thumb.append(el('span','pin-label',t('置頂','Pinned')));
  const meta=el('div','work-meta');meta.append(el('span','work-id',w.id||'2026'),el('h3','',tr(w,'title')));
  b.append(thumb,meta);b.addEventListener('click',()=>{activeWork=w;renderWork(w);$('work-dialog').showModal()});wg.append(b);
 }
 $('works-count').textContent=all.length?list.length+' / '+all.length+' '+t('件作品','works'):'';
 const more=$('more-works'),less=$('less-works');
 more.textContent=t('顯示更多作品','Show more works');more.hidden=list.length>=all.length;more.setAttribute('aria-expanded',String(galleryRows>2));
 less.textContent=t('收合','Show less');less.hidden=galleryRows<=2||all.length<=cols*2;
}
$('more-works').addEventListener('click',()=>{galleryRows+=2;renderGallery()});
$('less-works').addEventListener('click',()=>{galleryRows=2;renderGallery();$('works').scrollIntoView({block:'start',behavior:'smooth'})});
window.addEventListener('resize',()=>{if(columns()!==galleryColumns)renderGallery()});

function renderShaping(){
 const s=Number($('shape-mesh').value),k=Number($('shape-count').value),rtl=$('shape-direction').value==='rtl';
 const stride=s+1,positions=stride*k;
 $('shape-positions').textContent=String(positions);$('shape-equation').textContent=stride+' × '+k;
 const area=$('shape-cards');area.replaceChildren();
 const label=(x)=>t(x[0],x[1]);
 const cards=[
  {start:true,inc:true,heading:['行首加格','Increase at row start'],steps:[
   [`上一列完成後，在即將成為新一列起點的邊界延伸 ${positions} 鎖針（${stride} × ${k}）。先建立新增的底邊。`,`At the end of the preceding row, extend its edge with ${positions} chains (${stride} × ${k}) to form the new foundation.`],
   ['依立針慣例翻面、起立針（例如 3 鎖針視為一支長針）；立針另計。','Turn and make your turning chain (for example, ch 3 counted as one dc); count it separately.'],
   [`從最外端往原織物織回：空格為 ${s} 鎖針、略過 ${s} 底邊針位、下一個針位長針；實格則在每個新增底邊針位織長針。最後銜接原本邊界。`,`Work back toward the original fabric: for an open cell, ch ${s}, skip ${s} foundation positions, dc in the next; for a filled cell, dc in each new foundation position. Join the original edge.`]
  ],note:[`底邊 +${positions} 格內針位，立針不包含在內。`,`+${positions} horizontal foundation positions; turning chains are separate.`]},
  {start:false,inc:true,heading:['行尾加格','Increase at row end'],steps:[
   [`實格：織到原本最後一支長針後，可用基礎長針（foundation dc）延伸 ${positions} 個針位，形成 ${k} 個實格。`,`Filled cells: after the last boundary dc, work ${positions} foundation dc positions to add ${k} filled cells.`],
   [`空格或多格：可先用一段另接的線，在上一列行尾對應的底邊長針處接出 ${positions} 鎖針並固定尾端，讓新格有可落針的底邊。`,`Open or multiple cells: before working the row, use a separate length of thread to attach ${positions} foundation chains at the corresponding previous-row edge and secure the end.`],
   [`織到原行尾後沿新增底邊往外織，每格 ${s} 鎖針、略過 ${s} 底邊針位、長針；最後收妥接線線頭。單格也可用特長針法，但針高須依網眼比例先試織。`,`Continue outward along the added foundation: ch ${s}, skip ${s} foundation positions, dc. Weave in the extra ends. A very tall stitch can also form a single open cell, but test its height for your mesh ratio.`]
  ],note:[`新增 ${k} 格需要 ${positions} 個水平針位；不是只在原末針重複長針。`,`${k} added cells require ${positions} horizontal positions, not repeated dc in the last stitch alone.`]},
  {start:true,inc:false,heading:['行首減格','Decrease at row start'],steps:[
   ['完成上一列後翻面，先不做立針。','Turn at the end of the preceding row; do not make the turning chain yet.'],
   [`用引拔針（sl st）沿針目或鎖針跨過 ${k} 格，移動到新的邊界長針；水平距離為 ${positions} 個針位。`,`Slip stitch along the stitches or chains across ${k} cells to the new boundary dc, a horizontal distance of ${positions} positions.`],
   ['從新邊界做立針，再按空格或實格正常織完整列。引拔步數依實際起點判斷，終點必須落在新邊界。','Make your turning chain at the new boundary and work the remaining row. Count slip stitches from your actual starting position; stop at the new boundary.']
  ],note:[`縮入 ${k} 格，減少 ${positions} 針位；保留新的邊界長針。`,`Reduce by ${k} cells / ${positions} positions; retain the new boundary dc.`]},
  {start:false,inc:false,heading:['行尾減格','Decrease at row end'],steps:[
   [`依圖案在行尾預留 ${k} 格不織（${positions} 個水平針位）。`,`Leave ${k} cells, or ${positions} horizontal positions, unworked at the end.`],
   ['織到最後一個需要保留的網格的邊界長針就停止。不要織入預留區。','Stop at the boundary dc of the last retained cell. Do not work into the omitted area.'],
   ['在新的邊界翻面，下一列按圖案繼續；若之後還要縮格，再依該列的行首或行尾規則處理。','Turn at the new edge and continue the next row. For further decreases, use the applicable start/end rule for that row.']
  ],note:[`減少 ${positions} 針位；不需要把末端針目合併為長針減針。`,`Remove ${positions} positions by omission, rather than dc stitches worked together.`]}
 ];
 for(const c of cards){
  const card=el('article','shape-card');card.append(el('p','overline',c.inc?'INCREASE / +':'DECREASE / −'),el('h3','',label(c.heading)));
  const left=c.start?!rtl:rtl,base=5,total=base+k,offset=left?k:0;
  const diagram=el('div','shape-diagram');diagram.style.setProperty('--shape-cols',String(total));diagram.setAttribute('role','img');diagram.setAttribute('aria-label',label(c.heading)+'，'+t('變動 ','Change ')+k+t(' 格',' cells'));
  const direction=el('div','shape-dir '+(rtl?'rtl':'ltr'));direction.append(el('span','',t('當列','Working row')),el('i'));diagram.append(direction);
  const top=el('div','shape-row'),bottom=el('div','shape-row');
  for(let i=0;i<total;i++){
   const retained=i>=offset&&i<offset+base;
   const omitted=!c.inc&&retained&&(left?i<offset+k:i>=offset+base-k);
   const added=c.inc&&(left?i<offset:i>=offset+base);
   top.append(el('i','shape-cell '+(added?'added':omitted?'removed':retained?'':'blank')));
   bottom.append(el('i','shape-cell '+(retained?'':'blank')));
  }
  diagram.append(top,el('p','shape-row-label',t('本列：','Current: ')+(base+(c.inc?k:-k))+t(' 格',' cells')),bottom,el('p','shape-row-label',t('上一列：5 格','Previous: 5 cells')));
  const steps=el('ol','shape-steps');for(const step of c.steps)steps.append(el('li','',label(step)));
  card.append(diagram,steps,el('p','shape-emphasis',label(c.note)));area.append(card);
 }
}
for(const id of ['shape-mesh','shape-count','shape-direction'])$(id).addEventListener('change',renderShaping);
function drawMeshes(){document.querySelectorAll('[data-mesh]').forEach(box=>{const n=Number(box.dataset.mesh);box.replaceChildren();for(let filled of [false,true]){const row=el('div','diagram-row');const count=2*(n+1)+1;for(let i=0;i<count;i++){const dc=filled||i%(n+1)===0;const slot=el('span','stitch'+(dc?'':' is-chain'));slot.append(el('i',dc?'dc':'ch'),el('span','pos',String(i+1)));row.append(slot)}box.append(row,el('p','diagram-caption',filled?t('相鄰兩實格','Two adjacent filled cells'):t('相鄰兩空格・共用中間長針','Two adjacent open cells · shared center dc')))}})}
function render(){document.documentElement.lang=t('zh-Hant','en');document.querySelectorAll('[data-zh][data-en]').forEach(n=>n.textContent=n.dataset[lang]);$('lang').textContent=t('EN','中文');if(tr(study,'title'))$('study-title').textContent=tr(study,'title');if(tr(study,'intro'))$('study-intro').textContent=tr(study,'intro');if(study.year)$('study-year').textContent=study.year;const hero=$('hero-photo').querySelector('img');hero.src=media(study.cover)||media(photo);hero.alt=t('2026 年織品作品合照','2026 textile collection');hero.style.objectFit=study.cover&&study.cover.replace(/^\//,'')!==photo?'contain':'cover';
renderGallery();renderShaping();
const mg=$('material-grid');mg.replaceChildren();for(const m of study.materials||[]){const card=el('article','material-card');const copy=el('div','material-copy');copy.append(el('p','overline',tr(m,'kind')),el('h3','',tr(m,'title')),el('p','',tr(m,'notes')));card.append(image(m.image||photo,tr(m,'title'),m.image?'':m.crop),copy);mg.append(card)}
const proc=$('process');proc.replaceChildren();for(const p of study.process||[]){const article=el('article');article.append(el('h3','',tr(p,'title')),el('p','',tr(p,'notes')));proc.append(article)}
const lib=$('pattern-library');lib.replaceChildren();const patterns=works.filter(w=>w.visible!==false&&media(w.pattern));if(!patterns.length)lib.append(el('p','',t('作品原始織圖尚待整理；日後可在各件作品中加入織圖、替代圖解與測量紀錄。','Original charts are not yet uploaded. Each work can later include a chart, alternative diagram and measurements.')));for(const w of patterns){const link=el('a','',tr(w,'title'));link.href=media(w.pattern);link.target='_blank';link.rel='noopener';lib.append(link)}drawMeshes();if(activeWork)renderWork(activeWork)}
function renderWork(w){const a=$('work-detail');a.replaceChildren(el('h2','',tr(w,'title')),workImage(w));const dl=el('dl');for(const [label,v] of [[t('檔案編號','Record ID'),w.id],[t('年份／日期','Year / date'),w.date||'2026'],[t('最近更新','Last updated'),w.updated_at],[t('線材','Thread'),w.yarn],[t('勾針','Hook'),w.hook],[t('網格結構','Mesh'),w.mesh],[t('格數','Grid size'),w.grid],[t('完成尺寸','Finished dimensions'),w.size],[t('包邊／收尾','Edging / finish'),tr(w,'edge')],[t('密度試片','Gauge swatch'),w.gauge]]){dl.append(el('dt','',label),el('dd','',v||t('待補記錄','To be recorded')))}a.append(dl);a.append(el('h3','',t('製作紀錄','Process notes')),el('p','',tr(w,'notes')||t('待補記錄','To be recorded')));a.append(el('h3','',t('織圖／替代圖解','Pattern / alternative diagram')));if(media(w.pattern)){const im=el('img','pattern-photo');im.src=media(w.pattern);im.alt=t('作品織圖','Work pattern');a.append(im)}a.append(el('p','',tr(w,'pattern_notes')||t('原始織圖待上傳','Original chart not uploaded yet')))}
$('lang').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('ekroz-language',lang)}catch{}render()});$('close-work').addEventListener('click',()=>$('work-dialog').close());$('work-dialog').addEventListener('close',()=>activeWork=null);$('work-dialog').addEventListener('click',e=>{if(e.target===$('work-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('cells').addEventListener('input',()=>{const n=$('cells').valueAsNumber,valid=Number.isInteger(n)&&n>=1&&n<=500;$('one').textContent=valid?2*n+1:'—';$('two').textContent=valid?3*n+1:'—'});
for(let y=0;y<13;y++)for(let x=0;x<13;x++){const d=Math.abs(x-6)+Math.abs(y-6);$('sample-pattern').append(el('i',d===5||d===2?'on':''))}
async function get(path){const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error(path);return r.json()}
render();Promise.all([get('data/textile-study.json'),get('data/textile-works.json')]).then(([s,w])=>{study=s;works=w;render()}).catch(e=>{$('works-grid').append(el('p','error',t('資料尚未載入，請重新整理。','Unable to load records. Please refresh.')));console.error(e)});

