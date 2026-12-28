const $ = s => document.querySelector(s)
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const statuses = {blocked:'Blocked',todo:'To do',in_progress:'In progress',client_review:'Client review',done:'Done'}
const priorities = ['urgent','high','normal','low']
const date = d => new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
function theme(dark){
  document.documentElement.classList.toggle('dark',dark)
  $('#theme').textContent = dark?'☀':'☾'
  localStorage.theme = dark?'dark':'light'
}
theme(localStorage.theme ? localStorage.theme==='dark' : matchMedia('(prefers-color-scheme: dark)').matches)
$('#theme').onclick=()=>theme(localStorage.theme!=='dark')

function start({today,items},{people}){
  const names = Object.fromEntries(people.map(p=>[p.initials,p.name+' · '+p.role]))
  const open = i=>i.status!=='done'
  const late = i=>open(i)&&i.due<today
  const blocked = i=>i.status==='blocked'
  const due = i=>open(i)&&i.due===today
  const groups = [
    ['All jobs',()=>true,'M3 5h18M3 12h18M3 19h18'],
    ['Overdue',late,'M12 7v6m0 4v.1M12 2a10 10 0 1 0 .01 0'],
    ['Blocked',blocked,'M12 2a10 10 0 1 0 .01 0M5 5l14 14'],
    ['Due today',due,'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4']
  ]
  $('time').textContent=new Date(today+'T00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  function options(id,label,entries){
    $(id).add(new Option(label,''))
    entries.forEach(([k,v])=>$(id).add(new Option(v,k)))
  }
  options('#client','All clients',[...new Set(items.map(i=>i.client))].sort().map(c=>[c,c]))
  options('#owner','All owners',people.map(p=>[p.initials,p.name]))
  options('#status','All statuses',Object.entries(statuses))
  let group=0,page=0,jobs=[]
  const size=15
  const rank=i=>late(i)?0:blocked(i)?1:due(i)?2:open(i)?3:4
  function load(){
    jobs=Array.from({length:Number($('#mode').value)},(_,n)=>items.map(i=>({...i,id:i.id+(n?'-'+(n+1):'')}))).flat()
    jobs.sort((a,b)=>rank(a)-rank(b)||a.due.localeCompare(b.due)||Number(blocked(b))-Number(blocked(a))||priorities.indexOf(a.priority)-priorities.indexOf(b.priority))
    $('form').reset()
  }
  function row(i,n){
    const deadline=late(i)?Math.round((Date.parse(today)-Date.parse(i.due))/86400000)+'d late':due(i)?'Today':date(i.due)
    return `<button class="row" data-index="${n}">
      <span class="job"><b>${esc(i.title)}</b><small>${esc([i.id,i.client,i.brand].join(' · '))}</small></span>
      <span class="tag ${i.status}">${statuses[i.status]}</span>
      <span class="priority ${i.priority}">${i.priority}</span>
      <span class="owners">${i.owners.map(o=>`<em title="${esc(names[o])}">${esc(o)}</em>`).join('')||'Unassigned'}</span>
      <b class="deadline ${late(i)?'red':due(i)?'blue':''}">${deadline}${late(i)?'<small>'+date(i.due)+'</small>':''}</b></button>`
  }
  function render(){
    const q=$('input').value.trim().toLowerCase()
    const client=$('#client').value, owner=$('#owner').value, status=$('#status').value
    const matches=jobs.filter(i=>(!client||client===i.client)&&(!owner||i.owners.includes(owner))&&(!status||i.status===status)&&
      [...Object.values(i),statuses[i.status],...i.owners.map(o=>names[o])].join(' ').toLowerCase().includes(q))
    $('#summary').innerHTML=groups.map(([label,test,path],n)=>`<button aria-pressed="${group===n}" data-group="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}<strong>${matches.filter(test).length}</strong></button>`).join('')
    const list=matches.filter(groups[group][1]), start=page*size
    const visible=list.slice(start,start+size)
    $('#results').innerHTML=list.length?`<div class="row heading"><span>Job · Client</span><span>Status</span><span>Priority</span><span>Owners</span><span>Due</span></div>
      ${visible.map(row).join('')}<footer>${start+1}–${start+visible.length} of ${list.length}
      <button id="prev" ${page?'':'disabled'}>Previous</button><button id="next" ${start+size>=list.length?'disabled':''}>Next</button></footer>`:
      `<article><h2>${jobs.length?'No matching jobs':'No work yet'}</h2>${jobs.length?'Try another owner or client.':'New jobs will appear here.'} <button id="restore">${jobs.length?'Clear filters':'Show normal data'}</button></article>`
    $('#results').onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.id==='restore'){if(!jobs.length)$('#mode').value='1';load();return}
      if(b.dataset.index!==undefined){
        const i=visible[b.dataset.index], d=$('dialog')
        d.innerHTML=`<form method="dialog"><button>Close</button></form>${esc(i.id)}<h2>${esc(i.title)}</h2>`+
          Object.entries({Client:i.client,Brand:i.brand,Type:i.type,Status:statuses[i.status],Priority:i.priority,Due:i.due,Owners:i.owners.map(o=>names[o]).join(', ')||'Unassigned'}).map(([k,v])=>`<p><b>${k}</b> ${esc(v)}</p>`).join('')
        d.showModal();return
      }
      page+=b.id==='next'?1:-1;render();$('#results').scrollIntoView()
    }
  }
  $('#summary').onclick=e=>{
    const b=e.target.closest('button')
    if(b){group=Number(b.dataset.group);page=0;render();$('#summary button[aria-pressed=true]').focus()}
  }
  $('form').oninput=()=>{page=0;render()}
  $('form').onreset=()=>{page=group=0;queueMicrotask(render)}
  $('form').onsubmit=e=>e.preventDefault()
  $('#mode').onchange=load
  load()
}
Promise.all(['work-items','people-and-clients'].map(async file=>{
  const res=await fetch('data/'+file+'.json')
  if(!res.ok)throw Error(file)
  return res.json()
})).then(data=>start(...data)).catch(()=>$('#results').textContent='Could not load the data. Serve this folder over HTTP and refresh.')
