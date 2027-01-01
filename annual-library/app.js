const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const el=(t,text='',cls='')=>{const a=document.createElement(t);a.className=cls;a.textContent=text;return a}
function button(t,fn,cls=''){const b=el('button',t,cls);b.onclick=fn;return b}
const E=D.entries, ids=Object.keys(E), annual=ids.filter(k=>!['X','H'].includes(E[k].scene))
const scenes=Object.keys(D.names).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
// 1018 already has an annual ID. Both tabs share the very same review.
const fan='R37-01'
E[fan].who='H-1018 范老师'
const marks=['喜欢','保留','待优化','淘汰'], tabs={roll:'底片簿',book:'作品集',extras:'另选',pairs:'对照',notes:'我的反馈',other:'附录',cast:'头像库'}
const prefix='hippyghosts.annual.2026.v1.', notes={}, dlg=q('#viewer')
let mode='roll', pins=[], current, list=[], timeout, disk=true
function say(t){clearTimeout(timeout);q('#notice').textContent=t;timeout=setTimeout(()=>q('#notice').textContent='',3200)}
function valid(v){return v && typeof v.text==='string' && (!v.mark||marks.includes(v.mark))}
function load(k){
 try{const v=JSON.parse(localStorage.getItem(prefix+k)||'null');if(valid(v))notes[k]=v}
 catch{disk=false}
}
ids.forEach(load)
const marked=k=>!!(notes[k]?.mark||notes[k]?.text.trim())
const reviewed=()=>ids.filter(marked)
function count(){
 q('#tabs [data-tab=notes]').textContent='我的反馈 '+reviewed().length
 q('#copy').textContent='复制全部反馈 · '+reviewed().length
 q('#pin').textContent='对比 '+pins.length+' / 2'
 q('#pin').classList.toggle('on',pins.length===2)
 q('#summary').textContent=annual.length+' 格年度底片　/　'+(scenes.length-2)+' 组　/　附录 '+(ids.filter(k=>E[k].scene==='X').length)+' 张　·　'+(disk?'反馈暂存于此浏览器':'无法保存，请立即导出反馈')
}
function sync(k){
 all('[data-edit="'+k+'"]').forEach(d=>{
   const t=d.querySelector('textarea')
   if(t.value!==(notes[k]?.text||''))t.value=notes[k]?.text||''
   d.querySelectorAll('.flags button').forEach(b=>b.classList.toggle('on',notes[k]?.mark===b.textContent))
 })
 count()
}
function save(k,fields){
 const v=notes[k]={text:'',mark:'',...notes[k],...fields}
 try{localStorage.setItem(prefix+k,JSON.stringify(v))}catch{disk=false;say('浏览器无法保存，请导出备份')}
 sync(k)
}
window.addEventListener('storage',ev=>{
 if(ev.key?.startsWith(prefix)){const k=ev.key.slice(prefix.length);if(ids.includes(k)){load(k);sync(k)}}
})
function editor(k){
 const d=el('div'), f=el('div','','flags'),t=el('textarea')
 d.dataset.edit=k
 for(const m of marks)f.append(button(m,()=>save(k,{mark:notes[k]?.mark===m?'':m}),notes[k]?.mark===m?'on':''))
 t.rows=1;t.value=notes[k]?.text||'';t.placeholder='写反馈…';t.setAttribute('aria-label',k+' 的反馈')
 t.oninput=()=>save(k,{text:t.value})
 d.append(f,t);return d
}
const scene=q('#scene'),filter=q('#filter'),query=q('#query'),version=q('#version')
scene.add(new Option('全部场景',''))
for(const g of scenes)if(!['X','H'].includes(g))scene.add(new Option(g+' '+D.names[g],g))
for(const v of Object.keys(D.versions).sort().reverse())version.add(new Option('第 '+v+' 版',v))
function tag(k,v=version.value){const matches=E[k].tags.filter(t=>t[0]===v);return matches.find(t=>t[1]==='正卷')||matches[0]}
function desc(k){const e=E[k];return k+'　'+(e.who||D.names[e.scene])}
function pair(k){
 if(pins.includes(k))pins=pins.filter(x=>x!==k)
 else if(pins.length<2)pins.push(k)
 else return say('已选两张，可取消其中一张再选')
 if(mode==='pairs')render()
 else{all('[data-pin]').forEach(b=>{b.classList.toggle('on',pins.includes(b.dataset.pin));b.textContent=pins.includes(b.dataset.pin)?'取消对比':'＋ 对比'});count()}
}
function card(k){
 const e=E[k], a=el('article'), view=button('',()=>openFrame(k),'photo'), img=el('img')
 a.dataset.id=k;img.loading='lazy';img.src=e.thumb;img.alt=desc(k);view.append(img)
 const m=el('div','','meta'),t=tag(k),pin=button(pins.includes(k)?'取消对比':'＋ 对比',()=>pair(k),pins.includes(k)?'on':'')
 pin.dataset.pin=k
 m.append(el('span',k,'num'),el('span',t?t.join(' '):e.who||e.era+(e.era.length===2&&!isNaN(+e.era)?' 稿':''),t?'picked':'small'),pin)
 const d=el('details'),orig=el('a','打开原底片 ↗')
 orig.target='_blank';orig.href=e.src
 d.append(el('summary',D.names[e.scene]+' · 来源'),el('div',e.file.split('/').pop()+(e.cell>=0?' · 第 '+(e.cell+1)+' 格':'')))
 if(e.old)d.append(el('div','07 旧号 '+e.old))
 if(e.parent)d.append(el('div','源自 '+e.parent))
 for(const t of e.tags)d.append(el('div',t.join('　')))
 d.append(orig)
 a.append(view,m,editor(k),d);return a
}
function matches(k){
 const e=E[k],f=filter.value,term=query.value.trim().replaceAll('+','＋').toLowerCase()
 if(scene.value&&e.scene!==scene.value&&!scene.hidden)return false
 if(f && (f==='未评'?marked(k):notes[k]?.mark!==f))return false
 if(mode==='cast'&&/^\d+$/.test(term))return (k===fan?'1018':k.slice(2))===term
 return !term||[desc(k),e.old,e.file.split('/').pop(),e.who||'',...e.tags.map(t=>t.join(' '))].join(' ').toLowerCase().includes(term)
}
function render(){
 const main=q('main'),intro=q('#intro'),v=version.value,ed=D.versions[v]
 main.replaceChildren();intro.replaceChildren();list=[]
 all('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===mode))
 scene.hidden=['other','pairs','cast'].includes(mode)
 filter.hidden=query.hidden=mode==='pairs'
 version.hidden=['other','notes','cast'].includes(mode)
 function group(label,items,pair=false,g=''){
   if(!items.length)return
   const s=el('section'),grid=el('div','',pair?'grid duo':g==='H'||mode==='cast'?'grid avatars':'grid')
   const h=el('h2',label+'　');h.append(el('small',items.length+' 张'));s.append(h)
   if(g&&D.history[g]){const d=el('details');d.append(el('summary','查看早期反馈'),...D.history[g].map(x=>el('p',x)));s.append(d)}
   for(const k of items){list.push(k);grid.append(card(k))}
   s.append(grid);main.append(s)
 }
 if(mode==='pairs'){
   if(pins.length){
     intro.append(button('清空对比',()=>{pins=[];render()}),el('span',pins.length===1?'　回底片簿选第二张':'　可逐张标记和评论'))
     group('自选对照',pins,true)
   }else{
     intro.append(el('p',ed.pairs.length?'左为原对照底片，右为当轮选片。也可在底片簿任选两张对比。':'本版没有固定对照组。可以去底片簿任选两张对比。'))
     for(const [before,k] of ed.pairs)group(D.names[E[k].scene]+' · '+tag(k)?.[2],[before,k],true)

   }
 }else if(mode==='roll'||mode==='notes'){
   const subset=(mode==='roll'?annual:reviewed()).filter(matches)
   for(const g of scenes)group(g+'　'+D.names[g],subset.filter(k=>E[k].scene===g),false,g)
 }else if(mode==='cast')group('HippyGhosts · 原头像',[fan,...ids.filter(k=>E[k].scene==='H')].filter(matches))
 else if(mode==='other')group('其他作品 · 会话附录',ids.filter(k=>E[k].scene==='X').filter(matches))
 else group('第 '+v+' 版 · '+tabs[mode],ed[mode].filter(matches))
 if(mode==='roll')intro.append(el('p','按场景看全部历稿。金色编号固定，右侧标签显示所选版本的去向。'))
 if(mode==='book'||mode==='extras')intro.append(el('p','选片顺序沿用当年版本，查看时保留整张底片。'))
 if(mode==='cast')intro.append(el('p','沿用原头像编号。例如 H-99 是 Nina，H-214 是银子，范老师 1018 共用底片 R37-01。'))
 if(mode!=='pairs')intro.append(el('span','当前 '+list.length+' 张　·　点照片放大，可用方向键翻看。标记不会移除原片。'))
 if(mode==='notes')intro.append(oldNotes(),el('p','复制会包含所有场景的反馈。换浏览器或清理数据前请导出 JSON，导入时已有意见优先。'))
 if(!list.length)main.append(el('div',mode==='notes'?'还没有符合条件的反馈':'当前没有匹配的照片','empty'))
 count()
}
function go(m){
 mode=Object.hasOwn(tabs,m)?m:'roll'
 scene.value=filter.value=query.value=''
 history.replaceState(null,'','#'+mode)
 render();scrollTo(0,0)
}
for(const [m,t] of Object.entries(tabs)){
 const b=button(t,()=>go(m));b.dataset.tab=m;q('#tabs').append(b)
}
for(const field of [scene,filter,query,version])field.oninput=()=>{render();scrollTo(0,0)}
q('#pin').onclick=()=>go('pairs')
const stage=q('#stage')
function fit(){
 const img=stage.querySelector('img')
 if(!img?.naturalWidth)return
 const w=img.naturalWidth/(E[current].cell<0?1:3),h=img.naturalHeight
 const scale=stage.classList.contains('large')?Math.max(1,stage.clientWidth/w*1.45):Math.min(stage.clientWidth/w,stage.clientHeight/h)
 const frame=stage.firstChild
 frame.style.width=w*scale+'px';frame.style.height=h*scale+'px'
 img.style.width=img.naturalWidth*scale+'px';img.style.marginLeft=-Math.max(0,E[current].cell)*w*scale+'px'
}
function openFrame(k){
 current=k;stage.classList.remove('large')
 if(!dlg.open)dlg.showModal()
 const fig=el('figure'),img=el('img')
 if(E[k].scene==='H')img.className='avatar';img.alt=desc(k);img.onload=fit;fig.append(img);stage.replaceChildren(fig);img.src=E[k].src
 q('#caption').textContent=desc(k)+'　'+(list.indexOf(k)+1)+' / '+list.length
 q('#edit').replaceChildren(editor(k));q('#zoom').textContent='放大'
}
function step(n){openFrame(list[(list.indexOf(current)+n+list.length)%list.length])}
q('#next').onclick=()=>step(1);q('#prev').onclick=()=>step(-1)
q('#close').onclick=()=>dlg.close()
stage.onclick=q('#zoom').onclick=()=>{q('#zoom').textContent=stage.classList.toggle('large')?'适应窗口':'放大';fit()}
window.addEventListener('resize',()=>{if(dlg.open)fit()})
dlg.onkeydown=e=>{if(e.target.tagName!=='TEXTAREA'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}
q('#copy').onclick=async()=>{
 const ks=reviewed()
 if(!ks.length)return say('还没有反馈')
 const s=['这一年 · 底片簿',...ks.map(k=>[desc(k),notes[k].mark,notes[k].text.trim()].filter(Boolean).join('　'))].join('\n')
 try{await navigator.clipboard.writeText(s);say('已复制 '+ks.length+' 条反馈')}catch{q('#fallback').showModal();const t=q('#fallback textarea');t.value=s;t.select()}
}
q('#backup').onclick=()=>{
 const data=Object.fromEntries(reviewed().map(k=>[k,{...notes[k],sha:E[k].sha,cell:E[k].cell}]))
 const a=el('a');a.download='这一年-审片-'+Date.now()+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:prefix,data},null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
q('#restore').onclick=()=>q('#file').click()
q('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
   const {format,data}=JSON.parse(await f.text())
   if(format!==prefix||!data||!Object.entries(data).every(([k,v])=>ids.includes(k)&&valid(v)&&v.sha===E[k].sha&&v.cell===E[k].cell))throw Error()
   let n=0,skip=0
   for(const [k,v] of Object.entries(data)){if(marked(k)){skip++;continue}save(k,{text:v.text,mark:v.mark});n++}
   go('notes');say('导入 '+n+' 条，保留本地 '+skip+' 条')
 }catch{say('文件格式或底片编号不匹配，未导入')}
 e.target.value=''
}
go(location.hash.slice(1))
function oldNotes(){
 const wrap=el('details'),t=el('textarea')
 t.rows=5;t.placeholder='粘贴旧页面「复制反馈」的全文，包括第一行版本号'
 wrap.append(el('summary','从 05B 至 10 版粘贴旧反馈'),t,button('按旧编号对应',()=>{
   const [header,...lines]=t.value.trim().replaceAll('\r','').split('\n')
   const ver=header.match(/这一年\s*(05B|06|07|08|09|10)/i)?.[1].toUpperCase()
   if(!ver)return say('请包含第一行版本号')
   let key='',items=new Map()
   for(const line of lines){
     const m=line.match(/^([^\s]+) [^　]+　(.*)$/)
     if(m){
       key=ids.find(k=>E[k].tags.some(tag=>tag[0]===ver&&tag[2]===m[1].replace('+','＋')))
       if(!key)return say('未找到 '+m[1]+'，未导入')
       items.set(key,[...(items.get(key)||[]),m[2]])
     }else if(key)items.get(key).push(line)
     else if(line.trim())return say('没有识别出原编号，未导入')
   }
   if(!items.size)return say('没有识别出反馈')
   for(const [k,lines] of items){
     const text='〔'+ver+'〕'+lines.join('\n').trim(),prev=notes[k]?.text||''
     if(!prev.includes(text))save(k,{text:[prev,text].filter(Boolean).join('\n')})
   }
   go('notes');say('已对应 '+items.size+' 张')
 }))
 return wrap
}
