'use strict';
const categories={design:{type:'form',label:'3D',zh:'3D',en:'3D',anchor:'archive-3d'},textiles:{type:'thread',label:'TEXTILES',zh:'織物',en:'Textiles',anchor:'archive-textiles'},writing:{type:'thought',label:'WRITING',zh:'文字紀錄',en:'Writing',anchor:'archive-writing'}};
let lang='zh', activeFilter='all', settings={}, entries=[], current=null;
try{lang=localStorage.getItem('ekroz-language')==='en'?'en':'zh'}catch{}
const grid=document.getElementById('archive-grid'), dialog=document.getElementById('detail');
const $=id=>document.getElementById(id);
function elem(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function tr(item,key){return lang==='en'?(item[key+'_en']||item[key]||''):(item[key]||item[key+'_en']||'')}
function safeMedia(value){
  if(typeof value!=='string'||!value.trim())return '';
  const v=value.trim();
  if(/^https:\/\//i.test(v)){try{return new URL(v).href}catch{return ''}}
  if(v.startsWith('//')||/^[a-z][a-z\d+.-]*:/i.test(v))return '';
  try{const url=new URL(v.replace(/^\//,''),document.baseURI);const base=new URL('.',document.baseURI);return url.origin===base.origin&&url.pathname.startsWith(base.pathname)?url.href:''}catch{return ''}
}
function safeLink(value){
  if(typeof value!=='string')return '';
  if(/^https?:\/\//i.test(value)||/^mailto:/i.test(value))return value;
  if(value.startsWith('#'))return value;
  return safeMedia(value)
}
function makeImage(src,alt){const image=elem('img');const safe=safeMedia(src);if(!safe)return null;image.src=safe;image.alt=alt||'';image.loading='lazy';image.decoding='async';return image}
function richContent(html){
  const wrapper=elem('div','detail-body');
  const parser=new DOMParser(),doc=parser.parseFromString(String(html||''),'text/html');
  const allowed=new Set(['P','BR','H1','H2','H3','H4','H5','H6','STRONG','B','EM','I','U','S','DEL','BLOCKQUOTE','UL','OL','LI','PRE','CODE','A','IMG','HR','FIGURE','FIGCAPTION','TABLE','THEAD','TBODY','TR','TD','TH']);
  const dangerous=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','BUTTON','SVG','MATH']);
  function add(parent,node){
    if(node.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(node.textContent));return}
    if(node.nodeType!==Node.ELEMENT_NODE||dangerous.has(node.tagName))return;
    if(!allowed.has(node.tagName)){for(const child of node.childNodes)add(parent,child);return}
    if(node.tagName==='IMG'){const im=makeImage(node.getAttribute('src'),node.getAttribute('alt'));if(im)parent.append(im);return}
    const out=elem(node.tagName.toLowerCase());
    if(node.tagName==='A'){const href=safeLink(node.getAttribute('href'));if(href){out.href=href;if(/^https?:/i.test(href)){out.target='_blank';out.rel='noopener noreferrer'}}}
    for(const child of node.childNodes)add(out,child);parent.append(out)
  }
  for(const node of doc.body.childNodes)add(wrapper,node);return wrapper;
}
function setText(id,value){const el=$(id);if(el&&value!==undefined&&value!=='')el.textContent=value}
function updateSettings(){
  const s=settings;
  if(s.brand){document.title=s.brand+' — Digital Garden';const logo=document.querySelector('.wordmark');logo.setAttribute('aria-label',s.brand);const mark=logo.querySelector('img');if(mark)mark.alt=s.brand;document.querySelector('footer span').textContent=s.brand+' © '+new Date().getFullYear()}
  setText('hero-label',s.hero_label);setText('hero-meta',s.hero_meta);setText('hero-line-1',s.hero_line_1);setText('hero-line-2',s.hero_line_2);
  setText('intro',s['intro_'+lang]||s.intro_zh);setText('about-heading',s['about_heading_'+lang]||s.about_heading_zh);setText('about-copy',s['about_'+lang]||s.about_zh);
  if(typeof s.accent==='string'&&/^#[0-9a-f]{6}$/i.test(s.accent))document.documentElement.style.setProperty('--accent',s.accent);
}
function pattern(){const p=elem('div','pattern');p.setAttribute('aria-hidden','true');for(let y=0;y<15;y++)for(let x=0;x<15;x++){const dx=Math.abs(x-7),dy=Math.abs(y-7);const i=elem('i');if(dx+dy===6||dx+dy===3||(dx===0&&dy<7)||(dy===0&&dx<7)||(dx===dy&&dx===1))i.className='filled';p.append(i)}return p}
function createEntry(item,index){
  const cat=categories[item.category];const title=lang==='en'?item.title_en||item.title:item.title||item.title_en;
  const cover=safeMedia(item.cover);let layout=item.layout||'auto';
  if(layout==='auto')layout=cover?'standard':item.category==='textiles'?'pattern':'note';
  if(!cover&&['wide','right','standard'].includes(layout))layout='note';
  if(cover&&layout==='pattern')layout='standard';
  const cls={paper:'text-entry',note:'note-entry',pattern:'thread-entry',wide:'image-entry',right:'image-entry patina',standard:'image-entry standard-entry'}[layout]||'note-entry';
  const article=elem('article','entry '+cls+(index>=5?' extra-entry':''));article.dataset.type=cat.type;
  const studyLink=item.category==='textiles'&&item.page==='textiles.html';if(studyLink)article.classList.add('textile-preview');const button=elem(studyLink?'a':'button','entry-open');if(studyLink)button.href='textiles.html';else button.type='button';
  if(['wide','right','standard'].includes(layout)&&cover){const photo=elem('div','photo');photo.append(makeImage(item.cover,title));button.append(photo)}
  else if(layout==='pattern'){const paper=elem('div','thread-paper');paper.append(pattern(),elem('div','pattern-label','FILET CROCHET / STUDY'));button.append(paper)}
  else{const paper=elem('div',layout==='paper'?'text-paper':'note');const meta=elem('div','entry-meta',cat.label);if(item.date)meta.append(elem('span','',item.date.replaceAll('-','.')));paper.append(meta,elem('h3','',title));if(layout==='paper')paper.append(elem('div','tiny-line'));paper.append(elem('p','',tr(item,'subtitle')));button.append(paper)}
  const caption=elem('div','entry-caption');const label=elem('span');
  if(['paper','note'].includes(layout))label.textContent=cat[lang];else{label.append(elem('strong','',title));if(tr(item,'subtitle'))label.append(elem('small','',tr(item,'subtitle')))}
  const plus=elem('span','', '+');plus.setAttribute('aria-hidden','true');caption.append(label,plus);button.append(caption);if(!studyLink)button.addEventListener('click',()=>{current=item;renderDetail();dialog.showModal()});article.append(button);return article;
}
function renderArchive(){
  const visible=entries.filter(e=>e.visible!==false&&(activeFilter==='all'||categories[e.category].type===activeFilter));
  grid.classList.toggle('filtered',activeFilter!=='all');grid.replaceChildren();
  if(!visible.length){grid.append(elem('p','empty-state',lang==='zh'?'目前還沒有內容。':'Nothing here yet.'));return}
  for(const [key,cat] of Object.entries(categories)){
    const items=visible.filter(e=>e.category===key);
    if(!items.length)continue;
    const group=elem('section','archive-group group-'+key);group.id=cat.anchor;
    const heading=elem('h3','archive-category-title',cat[lang]);
    const itemsGrid=elem('div','archive-group-items');items.forEach((item,index)=>itemsGrid.append(createEntry(item,index)));
    group.append(heading,itemsGrid);grid.append(group);
  }
}
function renderDetail(){
  if(!current)return;const item=current, title=lang==='en'?item.title_en||item.title:item.title||item.title_en;
  $('detail-category').textContent=categories[item.category].label+(item.date?' / '+item.date:'');
  const area=$('detail-content');area.replaceChildren(elem('h2','',title));
  const cover=makeImage(item.cover,title);if(cover)area.append(cover);
  if(tr(item,'subtitle'))area.append(elem('p','',tr(item,'subtitle')));
  if(item.materials||item.size){const f=elem('div','detail-facts');if(item.materials)f.append(elem('div','',(lang==='zh'?'線材 / 工具：':'Materials / Tools: ')+item.materials));if(item.size)f.append(elem('div','',(lang==='zh'?'尺寸：':'Size: ')+item.size));area.append(f)}
  area.append(richContent(tr(item,'body')));
  if(Array.isArray(item.gallery)&&item.gallery.length){const gallery=elem('div','detail-gallery');for(const src of item.gallery){const img=makeImage(src,title);if(img)gallery.append(img)}area.append(gallery)}
}
function updateLanguage(){
  document.documentElement.lang=lang==='zh'?'zh-Hant':'en';
  document.querySelectorAll('[data-zh][data-en]').forEach(el=>el.textContent=el.dataset[lang]);$('lang').textContent=lang==='zh'?'EN':'中文';
  updateSettings();renderArchive();if(current)renderDetail();
}
$('lang').addEventListener('click',()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('ekroz-language',lang)}catch{}updateLanguage()});
const filters=document.querySelectorAll('[data-filter]');
function setFilter(value){activeFilter=value;filters.forEach(b=>{const on=b.dataset.filter===value;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});renderArchive()}
filters.forEach(btn=>{btn.setAttribute('aria-pressed',String(btn.dataset.filter===activeFilter));btn.addEventListener('click',()=>setFilter(btn.dataset.filter))});
document.querySelectorAll('[data-archive-nav]').forEach(a=>a.addEventListener('click',()=>{if(activeFilter!=='all')setFilter('all')}));
$('close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});dialog.addEventListener('close',()=>current=null);
async function loadJSON(path){const res=await fetch(path,{cache:'no-cache'});if(!res.ok)throw new Error(path+' '+res.status);return res.json()}
async function start(){
  try{const [s,...lists]=await Promise.all([loadJSON('data/settings.json'),...Object.keys(categories).map(key=>loadJSON('data/'+key+'.json'))]);settings=s;entries=lists.flatMap((list,i)=>list.map(item=>({...item,category:Object.keys(categories)[i]}))).sort((a,b)=>(Number(a.order)||100)-(Number(b.order)||100));updateLanguage();const target=location.hash.slice(1);if(['archive-3d','archive-textiles','archive-writing'].includes(target))requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start'}))}
  catch(err){console.error(err);grid.replaceChildren(elem('p','empty-state',lang==='zh'?'載入內容時發生問題，請重新整理頁面。':'Unable to load content. Please refresh.'))}
}
start();


