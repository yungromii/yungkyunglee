(() => {
window.ATLAS_EN={
'밈 유니버스':'Meme Universe','검색':'Search','자료 검색':'Search collection','필터':'Filters','필터 초기화':'Reset filters','필터 닫기':'Close filters','전체 자료':'All items','보기 방식':'View','캔버스':'Canvas','갤러리':'Gallery','테이블':'Table','미분류':'Unclassified','자료':'Item','자료 캔버스':'Collection canvas','자료 정보':'Item information','상세 패널 닫기':'Close item','축소':'Zoom out','확대':'Zoom in','전체 맞춤':'Fit all','← 전체 지도':'← Outer map','대표 이미지':'Cover image','내부 지도 열기':'Open inner map','영상':'Video','도구':'Tools','헤더':'Header','화면 영역 접기·펼치기':'Show or hide interface panels','스크롤로 확대·축소 · 빈 공간 드래그로 이동':'Scroll to zoom · Drag empty space to pan','조건에 맞는 자료가 없어요.':'No matching items.',
'실존 인물':'Real people','동물':'Animals','가상 캐릭터':'Fictional characters','사물·장소':'Objects / places','텍스트·추상 표현':'Text / abstract','인물·캐릭터':'Person / character','장면·사건':'Scene / event','대사·문구':'Quote / phrase','표정·동작':'Expression / gesture','음원·소리':'Music / sound','형식·템플릿':'Format / template','낮음':'Low','중간':'Medium','높음':'High','원본 재사용':'Reusing the original','문구 교체':'Replacing text','편집·합성':'Editing / compositing','모방·재연':'Imitation / reenactment','파생 창작':'Derivative creation','부조화·의외성':'Incongruity / surprise','과장·왜곡':'Exaggeration / distortion','실수·민망함':'Mistakes / awkwardness','공감':'Relatability','패러디·인용':'Parody / reference','반복·변주':'Repetition / variation','부조리':'Absurdity'
};

// Deterministic, weighted attribute neighborhoods. Filters keep these positions stable.
const layoutHash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function attributeSimilarity(a,b,defs={}){
 let score=0,total=0;
 for(const k of Object.keys(defs)){const x=new Set(a.axes?.[k]||[]),y=new Set(b.axes?.[k]||[]);if(!x.size&&!y.size)continue;const w=k==='unit'?3:k==='reproduction'?2:k==='entity'?.6:1,union=new Set([...x,...y]).size;score+=w*[...x].filter(v=>y.has(v)).length/union;total+=w}
 return total?score/total:0;
}
function outerClusterLayout(items,defs={}){
 if(!items.length)return new Map();
 const sorted=[...items].sort((a,b)=>layoutHash(a.id)-layoutHash(b.id)||a.id.localeCompare(b.id));
 const classified=sorted.filter(r=>Object.values(r.axes||{}).some(v=>v.length));
 const pool=classified.length?classified:sorted,k=Math.min(pool.length,Math.max(1,Math.min(18,Math.round(Math.sqrt(items.length/3)))));
 const seeds=[pool[0]];
 while(seeds.length<k){let best=null,distance=-1;for(const r of pool){if(seeds.includes(r))continue;const d=1-Math.max(...seeds.map(s=>attributeSimilarity(r,s,defs)));if(d>distance){best=r;distance=d}}if(!best||distance<.08)break;seeds.push(best)}
 let groups=[];
 for(let round=0;round<3;round++){
  groups=seeds.map(()=>[]);for(const r of sorted){let bi=0,bs=-1;seeds.forEach((s,i)=>{const v=r.id===s.id?2:attributeSimilarity(r,s,defs);if(v>bs){bi=i;bs=v}});groups[bi].push(r)}
  if(round<2)groups.forEach((g,i)=>{if(!g.length)return;const sample=g.filter((_,j)=>j%Math.max(1,Math.ceil(g.length/60))===0);let best=seeds[i],bs=-1;for(const r of sample){const s=sample.reduce((n,x)=>n+attributeSimilarity(r,x,defs),0);if(s>bs){bs=s;best=r}}seeds[i]=best});
 }
 const islands=groups.filter(g=>g.length).map(g=>{const ps=[];g.forEach((r,i)=>{let p;for(let t=i;t<100000;t++){const a=t*2.3999632297+(layoutHash(r.id)%31)*.008,d=125*Math.sqrt(t);p={x:Math.cos(a)*d*1.12,y:Math.sin(a)*d*.9};if(ps.every(q=>Math.abs(q.x-p.x)>=232||Math.abs(q.y-p.y)>=232))break}ps.push({...p,r})});const minX=Math.min(...ps.map(p=>p.x)),maxX=Math.max(...ps.map(p=>p.x)),minY=Math.min(...ps.map(p=>p.y)),maxY=Math.max(...ps.map(p=>p.y));const cx=(minX+maxX)/2,cy=(minY+maxY)/2;ps.forEach(p=>{p.x-=cx;p.y-=cy});return {ps,rx:(maxX-minX)/2+150,ry:(maxY-minY)/2+150}}).sort((a,b)=>b.ps.length-a.ps.length);
 const placed=[];for(const g of islands){let x=0,y=0;for(let t=0;t<100000;t++){const a=t*2.3999632297,d=70*Math.sqrt(t);x=Math.cos(a)*d*1.2;y=Math.sin(a)*d;if(placed.every(p=>Math.abs(x-p.x)>=g.rx+p.rx+90||Math.abs(y-p.y)>=g.ry+p.ry+90))break}placed.push({...g,x,y})}
 const result=new Map();for(const g of placed)for(const p of g.ps){const saved=p.r.canvasPosition;result.set(p.r.id,{x:saved?.layoutVersion===3?saved.x:g.x+p.x-100,y:saved?.layoutVersion===3?saved.y:g.y+p.y-100,w:200,h:200,rotate:0})}return result;
}

// Shared archive migration and relationship rules for browser, API and backups.
function migrateHierarchy(data){
 if(data.hierarchyVersion===1)return false;
 data.legacyGroups=[...(data.legacyGroups||[]),...(data.groups||[])];
 for(const g of data.groups||[]){
  const members=data.items.filter(r=>!r.deleted&&r.groupId===g.id);
  if(!members.length)continue;
  const root=members.find(r=>r.name===g.name)||members[0];
  if(g.description&&!root.mapDescription)root.mapDescription=g.description;
  for(const r of members)if(r.id!==root.id&&!r.parentId)r.parentId=root.id;
 }
 for(const r of data.items)delete r.groupId;
 data.groups=[];data.hierarchyVersion=1;return true;
}
function validHierarchy(items){
 if(!Array.isArray(items)||items.some(r=>!r||typeof r!=='object'))return false;
 const map=new Map(items.map(r=>[r.id,r]));
 return items.every(r=>{
  if(r.innerPosition!=null&&(!Number.isFinite(r.innerPosition.x)||!Number.isFinite(r.innerPosition.y)))return false;
  if(!r.parentId)return true;
  const parent=map.get(r.parentId);
  return typeof r.parentId==='string'&&!!parent&&parent.id!==r.id&&!parent.parentId;
 });
}
function childrenOf(items,id){return items.filter(r=>!r.deleted&&r.parentId===id)}
function outerItems(items){const map=new Map(items.map(r=>[r.id,r]));return items.filter(r=>!r.deleted&&(!r.parentId||!map.get(r.parentId)||map.get(r.parentId).deleted))}

// Legacy typed connections remain readable; all new connections are undirected.
const legacyTypes=new Set(['derived','same-format','combined','reference']);
const pair=r=>[r.from,r.to].sort().join(':');
function normalizeRelations(relations=[]){const seen=new Set();return relations.filter(r=>{const key=pair(r);if(seen.has(key))return false;seen.add(key);return true}).map(r=>({id:r.id,from:r.from,to:r.to}))}
function validRelations(relations,items){
 if(relations==null)return true;if(!Array.isArray(relations)||relations.length>20000)return false;
 const ids=new Set(items.map(r=>r.id)),seen=new Set(),pairs=new Set();
 return relations.every(r=>{if(!r||typeof r.id!=='string'||!/^[-\w]{1,100}$/.test(r.id)||seen.has(r.id)||!ids.has(r.from)||!ids.has(r.to)||r.from===r.to||(r.type!=null&&!legacyTypes.has(r.type)))return false;seen.add(r.id);const key=pair(r);if(pairs.has(key)&&r.type==null)return false;pairs.add(key);return true});
}
function allRelations(items,relations=[]){const active=new Map(items.filter(r=>!r.deleted).map(r=>[r.id,r]));const manual=normalizeRelations(relations.filter(r=>active.has(r.from)&&active.has(r.to))),pairs=new Set(manual.map(pair));return [...manual,...items.filter(r=>!r.deleted&&r.parentId&&active.has(r.parentId)&&!pairs.has(pair({from:r.parentId,to:r.id}))).map(r=>({id:'child-'+r.id,from:r.parentId,to:r.id,implicit:true}))]}
function visibleRelations(items,relations,mapId,visibleIds,defs={},positions=new Map()){
 if(!mapId){const out=[],seen=new Set();for(const e of tagRelations(items,defs,visibleIds,positions)){const key=pair(e);if(!seen.has(key)){seen.add(key);out.push(e)}}return out}
 const visible=new Set(visibleIds),out=[],seen=new Set();
 for(const e of allRelations(items,relations)){const key=pair(e);if(e.from!==e.to&&visible.has(e.from)&&visible.has(e.to)&&!seen.has(key)){seen.add(key);out.push(e)}}return out;
}

// A spanning tree links every visible member of a tag without a complete mesh.
function tagRelations(items,defs,visibleIds,positions=new Map()){
 const active=new Map(items.filter(r=>!r.deleted).map(r=>[r.id,r])),visible=new Set(visibleIds),groups=new Map(),out=[];
 const themeKey=Object.keys(defs||{}).find(k=>k==='axis_6e6458fe65e0433ab87a2db2a4f6093f')||Object.keys(defs||{}).find(k=>defs[k].name==='주제·계열');
 const def=defs?.[themeKey];if(!def?.connectOnMap)return out;
 for(const id of visible){const r=active.get(id);if(!r)continue;for(const value of r.axes?.[themeKey]||[]){if(!def.options.includes(value))continue;if(!groups.has(value))groups.set(value,new Set());groups.get(value).add(id)}}
 const point=id=>{const p=positions.get(id);if(p)return {x:p.x+p.w/2,y:p.y+p.h/2};let h=0;for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return {x:h%10000,y:Math.floor(h/10000)}};
 for(const members of groups.values()){
  const ids=[...members].sort();if(ids.length<2)continue;const points=ids.map(point),used=new Set([0]),best=ids.map(()=>Infinity),parent=ids.map(()=>0);let current=0;
  while(used.size<ids.length){for(let i=0;i<ids.length;i++){if(used.has(i))continue;const d=(points[current].x-points[i].x)**2+(points[current].y-points[i].y)**2;if(d<best[i]){best[i]=d;parent[i]=current}}let next=-1;for(let i=0;i<ids.length;i++)if(!used.has(i)&&(next<0||best[i]<best[next]))next=i;if(next<0)break;out.push({id:'auto-'+ids[parent[next]]+'-'+ids[next],from:ids[parent[next]],to:ids[next],auto:true,implicit:true});used.add(next);current=next}
 }
 return out;
}


function createRelationMap(o){
 const canvas=o.canvas,board=o.board,dock=document.createElement('div');dock.className='relation-focus';dock.hidden=true;dock.setAttribute('aria-live','polite');canvas.parentElement.append(dock);
 let focus=null,detailOpen=false;
 const en=()=>o.lang()==='en',e=o.escape,t=(ko,english)=>en()?english:ko;
 const edges=()=>visibleRelations(o.items(),o.relations(),o.mapId(),o.visible().map(r=>r.id),o.defs?.()||{},o.layout());
 const get=id=>o.items().find(r=>r.id===id&&!r.deleted);
 function select(id){if(!get(id))return;focus=id;draw()}
 function clear(){focus=null;draw()}
 function draw(){
  const visible=o.visible(),enabled=o.enabled?.()!==false;
  if(!visible.some(r=>r.id===focus)||!enabled)focus=null;
  const connections=enabled?edges():[],connected=connections.filter(r=>r.from===focus||r.to===focus),ids=new Set(connected.flatMap(r=>[r.from,r.to]));
  board.querySelectorAll('[data-card]').forEach(card=>{card.classList.toggle('relation-selected',card.dataset.card===focus);card.classList.toggle('relation-neighbor',card.dataset.card!==focus&&ids.has(card.dataset.card));card.querySelector('[data-item]')?.setAttribute('aria-pressed',String(card.dataset.card===focus))});
  let svg=board.querySelector('.map-links');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('map-links');board.prepend(svg)}svg.setAttribute('aria-hidden','true');
  svg.innerHTML=connections.map(r=>{const p=o.layout().get(r.from),q=o.layout().get(r.to);return p&&q?`<line class="relation-line${r.auto?' auto-link':''}${r.from===focus||r.to===focus?' is-active':''}" x1="${p.x+p.w/2}" y1="${p.y+p.h/2}" x2="${q.x+q.w/2}" y2="${q.y+q.h/2}"/>`:''}).join('');
  dock.hidden=!focus||o.view()!=='scatter'||detailOpen;if(dock.hidden)return;const r=get(focus);if(!r)return;
  dock.innerHTML=`<div class="relation-focus-heading"><strong data-no-translate>${e(o.name(r))}</strong><button data-focus-detail>${e(t('정보','Info'))}</button>${o.items().some(v=>!v.deleted&&v.parentId===r.id)?`<button data-focus-enter>${e(t('내부 지도','Inner map'))} ↗</button>`:''}<button data-focus-clear aria-label="${e(t('선택 해제','Clear selection'))}">×</button></div>${connected.length?`<div class="relation-neighbors">${connected.map(edge=>{const other=edge.from===focus?edge.to:edge.from;return `<button data-focus-neighbor="${e(other)}"><b data-no-translate>${e(o.name(get(other)))}</b></button>`}).join('')}</div>`:''}`;
 }
 canvas.addEventListener('click',ev=>{if(o.suppressed?.())return;const b=ev.target.closest('[data-item]');if(b&&o.enabled?.()!==false){ev.stopImmediatePropagation();const id=b.dataset.item;if(focus===id){o.onDetail(id);return}select(id);return}if(!ev.target.closest('button,[data-card]'))clear()},true);
 dock.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-focus-clear'))clear();else if(b.hasAttribute('data-focus-detail'))o.onDetail(focus);else if(b.hasAttribute('data-focus-enter')){o.onEnter(focus);clear()}else if(b.dataset.focusNeighbor)select(b.dataset.focusNeighbor)});
 return {draw,clear,select,setDetailOpen(value){detailOpen=!!value;draw()},get focused(){return focus}};
}





const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let archive,items=[],defs={},byId=new Map(),lang='ko';try{lang=localStorage.getItem('meme-universe-language')==='en'?'en':'ko'}catch{}
const state={view:'scatter',query:'',filters:{},mapId:null,selected:null,open:new Set()},camera={x:0,y:0,scale:1},layout=new Map(),positions=new Map(),canvas=$('#scatterView');
let outerCamera=null,fitScale=1,signature='',drag=null,space=false,suppressUntil=0,cooldown=0,hovered=null,layer=100;
const name=r=>lang==='en'?(r.nameEn||r.name):r.name,children=id=>childrenOf(items,id);
function tr(v){if(lang!=='en')return v;for(const d of Object.values(defs)){if(d.name===v&&d.nameEn)return d.nameEn;if(d.optionsEn?.[v])return d.optionsEn[v]}return window.ATLAS_EN[v]||v}
function matches(r,ignore){const text=[r.name,r.nameEn,...Object.values(r.axes).flat()].join(' ').toLowerCase().replace(/\s/g,'');if(state.query.trim().toLowerCase().split(/\s+/).filter(Boolean).some(q=>!text.includes(q)))return false;return Object.entries(state.filters).every(([k,vs])=>k===ignore||!vs.length||vs.some(v=>v==='미분류'?!r.axes[k]?.length:r.axes[k]?.includes(v)))}
function rows(){return items.filter(r=>matches(r))}
function mapRows(){if(state.mapId)return [byId.get(state.mapId),...children(state.mapId).filter(r=>matches(r))].filter(Boolean);return outerItems(items).filter(r=>matches(r)||children(r.id).some(c=>matches(c)))}
function media(r,large=false){const src=esc(r.image);if(r.mediaType?.startsWith('video/'))return large?`<video src="${src}" controls preload="metadata"></video>`:`<span class="media-symbol" aria-label="${esc(tr('영상'))}">▶</span>`;if(r.mediaType?.startsWith('audio/'))return large?`<audio src="${src}" controls></audio>`:'<span class="media-symbol">♫</span>';return r.image?`<img src="${src}" alt="${esc(name(r))}" loading="lazy">`:'<span class="media-symbol">↗</span>'}
function filters(){
 $('#facets').innerHTML=Object.entries(defs).map(([k,d])=>{const vs=state.filters[k]||[];return `<details class="facet ${vs.length?'selected':''}" data-key="${k}" ${state.open.has(k)?'open':''}><summary><span class="facet-heading"><span class="facet-name">${esc(tr(d.name))}</span><span class="facet-selected-count">${vs.length||''}</span><span class="chevron">⌄</span></span></summary><div class="facet-options">${[...d.options,'미분류'].map(v=>{const count=items.filter(r=>matches(r,k)&&(v==='미분류'?!r.axes[k]?.length:r.axes[k]?.includes(v))).length;return `<button data-filter="${k}" data-value="${esc(v)}" class="${vs.includes(v)?'active':''}" aria-pressed="${vs.includes(v)}"><span>${esc(tr(v))}</span><em>${count}</em></button>`}).join('')}</div></details>`}).join('');
 $$('.facet').forEach(d=>d.ontoggle=()=>d.open?state.open.add(d.dataset.key):state.open.delete(d.dataset.key));
 $('#filterChips').innerHTML=Object.entries(state.filters).flatMap(([k,vs])=>vs.map(v=>`<button class="filter-chip" data-filter="${k}" data-value="${esc(v)}">${esc(tr(defs[k].name))} · ${esc(tr(v))} ×</button>`)).join('');
}
function hash(id){let h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function updateLayout(){layout.clear();const all=state.mapId?[byId.get(state.mapId),...children(state.mapId)]:outerItems(items),grid=outerClusterLayout(all,defs);all.forEach((r,i)=>{const h=hash(r.id);let p;if(state.mapId){const a=(i-1)*2.3999632297-.8,d=325+Math.floor((i-1)/7)*200;p=i?{x:Math.cos(a)*d-90,y:Math.sin(a)*d-90,w:180,h:180,rotate:(h%100-50)/10}:{x:-130,y:-130,w:260,h:260,rotate:0}}else p=grid.get(r.id);const saved=positions.get((state.mapId||'outer')+':'+r.id)||(state.mapId?r.innerPosition:null);if(saved){p.x=saved.x;p.y=saved.y}layout.set(r.id,p)})}
function drawLinks(){relationMap.draw()}
function applyCamera(){$('#scatterBoard').style.setProperty('--map-line-width',(.8/camera.scale)+'px');$('#scatterBoard').style.setProperty('--map-line-active-width',(1.3/camera.scale)+'px');$('#scatterBoard').style.setProperty('--map-line-dash',(2/camera.scale)+' '+(5/camera.scale));$('#scatterBoard').style.transform=`translate(${camera.x}px,${camera.y}px) scale(${camera.scale})`;$('#zoomLabel').textContent=Math.round(camera.scale*100)+'%'}
function fit(){if(canvas.hidden||!canvas.clientWidth)return;const ps=mapRows().map(r=>layout.get(r.id)).filter(Boolean);if(!ps.length)return;const left=Math.min(...ps.map(p=>p.x-30)),right=Math.max(...ps.map(p=>p.x+p.w+30)),top=Math.min(...ps.map(p=>p.y-30)),bottom=Math.max(...ps.map(p=>p.y+p.h+30));camera.scale=Math.max(.025,Math.min(state.mapId?1:1.35,(canvas.clientWidth-55)/(right-left),(canvas.clientHeight-95)/(bottom-top)));camera.x=(canvas.clientWidth-(left+right)*camera.scale)/2;camera.y=(canvas.clientHeight-35-(top+bottom)*camera.scale)/2;if(state.mapId)fitScale=camera.scale;applyCamera()}
function render(){
 if(!archive)return;filters();const visible=rows(),mapped=mapRows();$('#totalCount').textContent=items.length;$('#criteriaCount').textContent=Object.keys(defs).length;
 for(const id of ['scatter','gallery','table'])$('#'+id+'View').hidden=state.view!==id;$('#canvasTools').hidden=state.view!=='scatter';$$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-selected',String(b.dataset.view===state.view))});
 $('#mapBar').hidden=!state.mapId||state.view!=='scatter';document.body.classList.toggle('inside-map',!!state.mapId);if(state.mapId)$('#mapTitle').textContent=name(byId.get(state.mapId));
 updateLayout();$('#scatterBoard').innerHTML='<svg class="map-links"></svg>'+mapped.map(r=>{const p=layout.get(r.id);return `<article class="scatter-card ${r.id===state.mapId?'map-root':''}" data-card="${r.id}" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;--angle:${p.rotate}deg"><button class="scatter-image" data-item="${r.id}" aria-label="${esc(name(r))}">${media(r)}</button></article>`}).join('');drawLinks();$('#canvasEmpty').hidden=!!mapped.length;$('#canvasEmpty').innerHTML=mapped.length?'':`<div class="empty-state">${esc(tr('조건에 맞는 자료가 없어요.'))}</div>`;
 $('#galleryView').innerHTML=`<div class="gallery-grid">${visible.map(r=>`<article class="select-card"><button class="gallery-card" data-item="${r.id}" aria-label="${esc(name(r))}">${media(r)}</button></article>`).join('')}</div>`;
 $('#tableView').innerHTML=`<table><thead><tr><th>${esc(tr('자료'))}</th>${Object.values(defs).map(d=>`<th>${esc(tr(d.name))}</th>`).join('')}</tr></thead><tbody>${visible.map(r=>`<tr><td><button class="table-item" data-item="${r.id}">${media(r)}<span>${esc(name(r))}</span></button></td>${Object.keys(defs).map(k=>`<td>${r.axes[k]?.length?r.axes[k].map(v=>esc(tr(v))).join('<br>'):esc(tr('미분류'))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const sig=state.mapId+'|'+state.view+'|'+mapped.map(r=>r.id).join('|');if(sig!==signature){signature=sig;requestAnimationFrame(fit)}else applyCamera();localize();
}
 function detail(id){const r=byId.get(id);if(!r)return;state.selected=id;relationMap.setDetailOpen(true);const kids=children(id);$('#detail').innerHTML=`<div class="detail-top"><span>${esc(tr('자료'))}</span><button id="closeDetail" aria-label="${esc(tr('상세 패널 닫기'))}">×</button></div><div class="detail-content"><h2>${esc(name(r))}</h2><div class="detail-image">${media(r,true)}</div>${r.parentId?`<button class="outline-btn" data-enter="${r.parentId}">${esc(tr('대표 이미지'))} · ${esc(name(byId.get(r.parentId)))} ↗</button>`:kids.length?`<button class="outline-btn" data-enter="${r.id}">${esc(tr('내부 지도 열기'))} ↗</button><div class="viewer-thumbs">${kids.map(c=>`<button data-item="${c.id}" aria-label="${esc(name(c))}">${media(c)}</button>`).join('')}</div>`:''}${relationPanel(r)}${Object.entries(defs).map(([k,d])=>`<section class="detail-section"><h3>${esc(tr(d.name))}</h3><div class="public-tags">${(r.axes[k]?.length?r.axes[k]:['미분류']).map(v=>`<span>${esc(tr(v))}</span>`).join('')}</div></section>`).join('')}</div>`;$('#detail').hidden=false;$('#backdrop').hidden=false;$('#detail').scrollTop=0;$('#closeDetail').onclick=closeDetail;}
 function closeDetail(){state.selected=null;relationMap.setDetailOpen(false);$('#detail').hidden=true;$('#backdrop').hidden=!$('#sidebar').classList.contains('open')}
function enter(id,back=null){const r=byId.get(id);if(!r)return;if(r.parentId)return enter(r.parentId);if(!state.mapId)outerCamera=back||{...camera};state.mapId=id;relationMap.clear();state.view='scatter';closeDetail();cooldown=performance.now()+600;render();requestAnimationFrame(()=>{fit();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)canvas.animate([{opacity:0},{opacity:1}],{duration:280})})}
function leave(){if(!state.mapId)return;const saved=outerCamera;state.mapId=null;relationMap.clear();outerCamera=null;cooldown=performance.now()+600;render();requestAnimationFrame(()=>{if(saved){Object.assign(camera,saved);applyCamera()}else fit()})}
function zoom(factor,px=canvas.clientWidth/2,py=canvas.clientHeight/2){if(performance.now()<cooldown||drag)return;const before={...camera},next=Math.max(.025,Math.min(5,camera.scale*factor));if(state.mapId&&factor<1&&next<fitScale*.62){leave();return}const ratio=next/camera.scale;camera.x=px-(px-camera.x)*ratio;camera.y=py-(py-camera.y)*ratio;camera.scale=next;applyCamera();if(!state.mapId&&factor>1){const candidates=mapRows().filter(r=>children(r.id).length),r=candidates.find(r=>r.id===hovered)||candidates.find(r=>{const p=layout.get(r.id);return Math.hypot(camera.x+(p.x+p.w/2)*next-px,camera.y+(p.y+p.h/2)*next-py)<Math.max(p.w,p.h)*next*.6});if(r&&layout.get(r.id).w*next>=Math.min(350,canvas.clientWidth*.55))enter(r.id,before)}}
function reset(){state.query='';state.filters={};state.mapId=null;$('#search').value='';render()}
$('#search').oninput=e=>{state.query=e.target.value;render()};$('#allItems').onclick=()=>{state.view='scatter';reset()};$('#clearFilters').onclick=reset;$('#home').onclick=e=>{e.preventDefault();closeDetail();state.view='scatter';reset()};$('#leaveMap').onclick=leave;$('#zoomIn').onclick=()=>{hovered=null;zoom(1.25)};$('#zoomOut').onclick=()=>zoom(.8);$('#fitBoard').onclick=fit;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.view){state.view=b.dataset.view;render()}if(b.dataset.filter){const k=b.dataset.filter,v=b.dataset.value,vs=state.filters[k]||[];state.filters[k]=vs.includes(v)?vs.filter(x=>x!==v):[...vs,v];state.open.add(k);render()}if(b.dataset.item&&performance.now()>suppressUntil)detail(b.dataset.item);if(b.dataset.enter)enter(b.dataset.enter)});
canvas.addEventListener('pointerover',e=>hovered=e.target.closest('[data-card]')?.dataset.card||null);
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;const card=e.target.closest('[data-card]');drag={id:e.pointerId,x:e.clientX,y:e.clientY,camera:{...camera},card:space?null:card,p:card?{...layout.get(card.dataset.card)}:null,moved:false};if(card)card.style.zIndex=++layer;canvas.classList.add('grabbing')});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){drag.moved=true;canvas.setPointerCapture(e.pointerId)}if(!drag.moved)return;e.preventDefault();if(drag.card){const p=layout.get(drag.card.dataset.card);p.x=drag.p.x+dx/camera.scale;p.y=drag.p.y+dy/camera.scale;drag.card.style.left=p.x+'px';drag.card.style.top=p.y+'px';drawLinks()}else{camera.x=drag.camera.x+dx;camera.y=drag.camera.y+dy;applyCamera()}});
function endDrag(e){if(!drag||drag.id!==e.pointerId)return;if(drag.moved){suppressUntil=performance.now()+350;if(drag.card){const p=layout.get(drag.card.dataset.card);if(e.type==='pointercancel'){Object.assign(p,drag.p);drag.card.style.left=p.x+'px';drag.card.style.top=p.y+'px';drawLinks()}else positions.set((state.mapId||'outer')+':'+drag.card.dataset.card,{x:p.x,y:p.y})}}drag=null;canvas.classList.remove('grabbing');if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)}
canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);canvas.addEventListener('dragstart',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(space||e.shiftKey){camera.x-=e.deltaX;camera.y-=e.deltaY;applyCamera()}else{const r=canvas.getBoundingClientRect();hovered=e.target.closest('[data-card]')?.dataset.card||null;zoom(Math.exp(-e.deltaY*(e.ctrlKey ? .008 : .0025)),e.clientX-r.left,e.clientY-r.top)}},{passive:false});
const touches=new Map();let pinch=0;canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2){if(drag)endDrag({pointerId:drag.id,type:'pointercancel'});const [a,b]=[...touches.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);for(const id of touches.keys())canvas.setPointerCapture(id);e.preventDefault();e.stopImmediatePropagation()}},true);canvas.addEventListener('pointermove',e=>{if(!touches.has(e.pointerId))return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===2&&pinch){const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y),r=canvas.getBoundingClientRect();zoom(d/pinch,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch=d;e.preventDefault();e.stopImmediatePropagation()}},true);for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,e=>{touches.delete(e.pointerId);if(pinch){pinch=0;suppressUntil=performance.now()+350;e.stopImmediatePropagation()}},true);
let chrome={header:false,sidebar:false};try{chrome={...chrome,...JSON.parse(localStorage.getItem('meme-universe-chrome')||'{}')}}catch{}
function closeSidebar(){$('#sidebar').classList.remove('open');if(!state.selected)$('#backdrop').hidden=true;applyChrome()}
function applyChrome(){for(const part of Object.keys(chrome)){document.body.classList.toggle(part+'-collapsed',chrome[part]);const b=$('[data-chrome="'+part+'"]'),collapsed=chrome[part]||(part==='sidebar'&&matchMedia('(max-width:800px)').matches&&!$('#sidebar').classList.contains('open'));b.setAttribute('aria-expanded',String(!collapsed));b.querySelector('i').textContent=collapsed?'＋':'−'}document.documentElement.style.setProperty('--header-height',$('#siteHeader').getBoundingClientRect().height+'px')}
function toggleChrome(part){if(part==='sidebar'&&matchMedia('(max-width:800px)').matches){chrome.sidebar=false;$('#sidebar').classList.toggle('open');$('#backdrop').hidden=!$('#sidebar').classList.contains('open')&&!state.selected}else chrome[part]=!chrome[part];applyChrome();try{localStorage.setItem('meme-universe-chrome',JSON.stringify(chrome))}catch{}requestAnimationFrame(fit)}
$$('[data-chrome]').forEach(b=>b.onclick=()=>toggleChrome(b.dataset.chrome));$('#closeSidebar').onclick=()=>{chrome.sidebar=true;closeSidebar();requestAnimationFrame(fit)};$('#mobileFilters').onclick=()=>toggleChrome('sidebar');$('#backdrop').onclick=()=>{closeDetail();closeSidebar()};new ResizeObserver(applyChrome).observe($('#siteHeader'));window.addEventListener('resize',()=>{applyChrome();fit()});
document.addEventListener('keydown',e=>{const typing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName);if(e.key==='Escape'){if(state.selected)closeDetail();else leave();closeSidebar()}if(typing)return;if(e.key==='/'){e.preventDefault();chrome.header=false;applyChrome();$('#search').focus()}if(e.code==='Space'){e.preventDefault();space=true;canvas.classList.add('space-pan')}if(document.activeElement===canvas){if(['+','='].includes(e.key))zoom(1.2);if(e.key==='-')zoom(1/1.2);if(e.key==='0')fit()}});document.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;canvas.classList.remove('space-pan')}});window.addEventListener('blur',()=>{space=false;touches.clear();pinch=0;if(drag)endDrag({pointerId:drag.id,type:'pointercancel'});canvas.classList.remove('space-pan','grabbing')});
const translations=new WeakMap(),attributeTranslations=new WeakMap();function setBrandTitle(value){const brand=$('.brand b');if(!brand)return;brand.replaceChildren(...[...value].map(char=>{const span=document.createElement('span');span.className='rainbow-letter';span.textContent=char;span.setAttribute('aria-hidden','true');return span}));brand.setAttribute('aria-label',value)}function localize(){document.documentElement.lang=lang;document.title=(lang==='en'?'Meme Universe':'밈 유니버스')+' 🪐';setBrandTitle(document.title);$('#languageBtn').textContent=lang==='en'?'한국어':'EN';$('#search').placeholder=tr('검색');$('#search').setAttribute('aria-label',tr('자료 검색'));const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=walk.nextNode()){if(n.parentElement?.closest('script,style,#languageBtn,[data-no-translate]'))continue;const old=translations.get(n),original=old&&n.nodeValue===old.output?old.original:n.nodeValue,output=tr(original.trim());translations.set(n,{original,output});if(n.nodeValue!==output)n.nodeValue=output}for(const el of $$('[aria-label]')){const value=el.getAttribute('aria-label'),old=attributeTranslations.get(el),original=old&&value===old.output?old.original:value,output=tr(original);attributeTranslations.set(el,{original,output});el.setAttribute('aria-label',output)}}
$('#languageBtn').onclick=()=>{lang=lang==='en'?'ko':'en';try{localStorage.setItem('meme-universe-language',lang)}catch{}render();if(state.selected)detail(state.selected)};

function relationPanel(r){const edges=allRelations(items,archive.relations||[]).filter(e=>!e.implicit&&(e.from===r.id||e.to===r.id));if(!edges.length)return '';return `<section class="relation-section"><h3>${lang==='en'?'Connections':'자료 연결'}</h3>${edges.map(edge=>{const other=byId.get(edge.from===r.id?edge.to:edge.from);return `<div class="relation-entry"><button class="relation-target" data-item="${other.id}">${media(other)}<span><b data-no-translate>${esc(name(other))}</b></span></button></div>`}).join('')}</section>`}
const relationMap=createRelationMap({canvas,board:$('#scatterBoard'),items:()=>items,defs:()=>defs,relations:()=>archive?.relations||[],mapId:()=>state.mapId,visible:mapRows,layout:()=>layout,view:()=>state.view,lang:()=>lang,escape:esc,name,onDetail:detail,onEnter:enter,suppressed:()=>performance.now()<suppressUntil});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!state.selected)relationMap.clear()});


applyChrome();
archive = collection;
defs = archive.defs;
items = archive.items;
byId = new Map(items.map(r => [r.id, r]));
render();
window.addEventListener('message', event => {
  if (event.source !== parent || !Number.isInteger(event.data)) return;
  const views = ['scatter','gallery','table','scatter'];
  if (!views[event.data]) return;
  closeDetail();
  relationMap.clear();
  state.view = views[event.data];
  state.mapId = event.data === 3 ? 'item-38' : null;
  render();
  if (state.mapId) detail(state.mapId);
});
})();
