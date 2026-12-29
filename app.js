const $=s=>document.querySelector(s)
const menu=$('.menu')
function toggle(open){
 $('#links').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}

const appToggle=$('.navapp'), subnav=$('#subnav')
function expand(on){
 if(!subnav)return
 subnav.hidden=!on
 appToggle.setAttribute('aria-expanded',String(on))
}
if(appToggle)appToggle.onclick=()=>expand(subnav.hidden)
function outside(e){
 if(!e.target.closest('.dropdown'))expand(false)
 if(!e.target.closest('header'))toggle(false)
}
document.addEventListener('click',outside)
document.addEventListener('focusin',outside)
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(subnav&&!subnav.hidden){expand(false);appToggle.focus()}
 else if(menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}
})
$('#links').addEventListener('click',e=>{if(e.target.closest('a')){expand(false);toggle(false)}})
menu.onclick=()=>{
 const open=menu.getAttribute('aria-expanded')!=='true'
 expand(false);toggle(open)
 if(open)$('#links a').focus()
}

const examples=[
 {label:'Equipment',question:'Did the repair stop the vibration?',hint:'A technician can close a job before the pump runs again. Compare the work order with the follow-up checks.',rows:[
 ['Work order','Repair recorded','Closed','Open'],['Follow-up test','Vibration after repair','Within limits','Above limit'],['Field inspection','Independent observation','No vibration','Vibration persists']],
 initial:[1,0,0],evaluate:([work,test,inspection])=>{
 if(work!==1&&(test||inspection))return ['Repair timing unclear','The records do not establish that the repair was completed before the checks. '+(test===2||inspection===2?'At least one check indicates a vibration problem.':'The available checks look favourable.'),'Confirm the repair time and compare it with the checks.']
 if(test&&inspection&&test!==inspection)return ['Conflicting checks','The test and the field inspection point to different conclusions about the vibration problem.','Check whether the pump was running at the same load during both checks.']
 if(test===2||inspection===2)return ['Contradicted','At least one post-repair check still shows vibration. '+(work===1?'Closing the work order does not confirm the repair worked.':'The repair outcome remains in question.'),'Repeat the test under the same operating conditions.']
 if(!test&&!inspection)return ['Outcome unconfirmed',work===1?'The work order records completion. There’s no follow-up evidence of performance.':'There is no post-repair observation to assess.','Add a follow-up test or field inspection.']

 if(test&&inspection)return ['Supported','The follow-up test and inspection both support the reported improvement after the repair.','Keep both findings with the work order.']
 return ['Conditional support','One check supports improvement. A second observation could show whether that result holds.','Add the other post-repair check.']
 }},
 {label:'Energy',question:'Did the building use 44 kWh in one hour?',hint:'Try a copy of Meter A. Then try a separate meter reading of 44 or 61 kWh.',rows:[
 ['Meter A','Original reading','44 kWh','61 kWh'],['Dashboard + AI summary','Both repeat Meter A'],['Second reading','Same circuit and hour','44 kWh','61 kWh','Copy of A']],
 initial:[1,1,0],evaluate:([meter,show,ref])=>{
 const copy=ref===3
 if(copy)ref=0
 let note=copy&&meter?'A copy adds no new measurement. ':show&&meter?'The dashboard and AI summary repeat Meter A. ':''
 if(meter&&ref&&meter!==ref)return ['Conflicting readings','The two independent meters differ by 17 kWh. Copies of Meter A cannot break the tie.','Check time alignment and calibration before relying on either reading.']
 if(meter===2||ref===2)return ['Contradicted',note+('A reading of 61 kWh conflicts with the reported 44 kWh.'),'Check meter calibration and confirm both reporting intervals.']
 if(meter&&ref)return ['Supported',note+'Two separate meters recorded 44 kWh for the same hour.','Keep both readings with the report.']
 return ['Insufficient evidence',note+(meter||ref?'Only one measurement supports the claim.':'No measurement is available.'),'Compare readings from two separate meters.']
 }},
 {label:'Food production',question:'Did pistachio lot P17 go into batch B42?',hint:'A lot can be scanned at the line without being used. Check what was weighed into the batch.',rows:[
 ['Batch sheet','Operator entry','P17','P19'],['Line scan','Lot present at the line','P17','P19'],['Weighing record','Lot added to batch B42','P17','P19']],
 initial:[1,2,0],evaluate:([sheet,scan,log])=>{
 if(sheet&&log&&sheet!==log)return ['Conflicting records','The batch sheet and weighing record identify different lots. A scan cannot settle which lot went into B42.','Check the original weighing record and lot quantities with QA.']
 if(log===2)return ['Review required','The weighing record shows P19. That does not rule out use of both lots.','Check for a separate P17 weighing entry.']
 if(log===1&&sheet===1)return [scan===2?'Supported with a discrepancy':'Supported','The batch sheet and weighing record both identify P17.'+(scan===2?' P19 was scanned, but the scan alone does not prove it was used.':''),scan===2?'Trace P19 separately before closing the investigation.':'Retain both records with the batch.']
 if(log===1)return ['Conditional support','The weighing record shows P17, but the operator entry is unavailable.'+(scan===2?' The line scan also places P19 at the line.':''),'Retrieve the batch sheet for comparison.']
 if(sheet===2)return ['Review required','The batch sheet names P19. Without the weighing record we cannot establish whether P17 was also used.','Check all weighing entries for B42.']
 if(sheet===1&&scan===1)return ['Use unconfirmed','The operator recorded P17 and the scan places it at the line. The scan cannot independently confirm that P17 went into B42.','Check the weighing record for B42.']
 return ['Lot unconfirmed',sheet&&scan&&sheet!==scan?'The batch sheet and line scan name different lots. We still need to know which one went into the batch.':'The available records do not establish which lot was dispensed.','Check the weighing record for B42.']
 }},
 {label:'Agriculture',question:'Did irrigation water reach the north field?',hint:'A pump can run while a field valve stays closed. Compare the pump log with the meter and an observation at the field inlet.',rows:[
 ['Pump log','Scheduled irrigation window','Running','Stopped'],['Field meter','North field inlet','Flow','No flow'],['Field check','Same inlet and time','Water seen','No water']],
 initial:[1,0,0],evaluate:([pump,flow,seen])=>{
 if(flow&&seen&&flow!==seen)return ['Conflicting records','The meter and the person checking the same inlet disagree. The pump log alone cannot settle this.','Confirm the time and test the field meter.']
 if(flow===2||seen===2)return ['Water delivery in doubt', (pump===1?'The pump ran, but ':'')+(flow===2&&seen===2?'both field checks indicate no water arrived.':flow===2?'the field meter recorded no flow.':'the field check found no water.'),'Check the valve and supply line to the north field.']
 if(flow===1||seen===1){
 if(pump===2)return ['Source unclear','There is evidence of water at the inlet while the pump was stopped. Another supply could explain this.','Check the water source and pump log times.']
 if(flow&&seen)return ['Water reached the inlet','Both checks show water entering the field. They cannot tell you whether every row received enough.','Check coverage across the field before judging irrigation quality.']
 return ['One field check supports delivery','One source shows water reached the inlet. The pump log alone cannot confirm delivery.','Compare the meter with an observation at the inlet.']
 }
 return ['Delivery unconfirmed',pump===1?'The pump ran. Neither record from the field is available to confirm water arrived.':pump===2?'The pump was stopped. Without field records, we cannot rule out another water source.':'There are no records for this irrigation window.','Add the field meter reading or an observation from the inlet.']
 }},
 {label:'Climate',question:'Did the repair reduce methane emissions?',hint:'A downwind monitor shows a lower reading after a repair. Add local wind data and a separate leak test to see what each can establish.',rows:[
 ['Monitor','After the repair','Lower reading','Higher reading'],['Local weather','Wind relative to the monitor','Comparable wind','Wind shifted'],['Independent leak test','Same source, comparable load','Leak rate fell','No reduction']],
 initial:[1,0,0],evaluate:([air,wind,test])=>{
 const context=!air?'The monitor reading is missing. ':!wind?'Wind data are missing, so the readings may not be comparable. ':wind===2?'A wind shift can change what reaches the monitor. ':'Wind conditions were similar. '
 if(test===2)return [air===1&&wind===1?'Conflicting evidence':'Reduction not supported',context+'The separate test found no reduction at the repaired source.','Check the measurement times and inspect the repair before reporting a reduction.']
 if(test===1){
 if(air===2&&wind===1)return ['Conflicting evidence',context+'The leak rate fell at the source, but the monitor reading rose.','Check for another source and compare both measurement windows.']
 return ['Source reduction supported',context+'The independent test found a lower leak rate at the repaired source. This does not establish a site-wide reduction.','Document the test conditions and confirm the improvement persists.']
 }
 if(!air)return ['Insufficient evidence',context+'Weather alone cannot establish whether the repair worked.','Retrieve a comparable measurement at the source.']
 if(!wind)return ['Outcome unconfirmed','A '+(air===1?'lower':'higher')+' reading at one monitor does not establish a change at the source.','Add wind observations for both periods, then check the leak at the source.']
 if(wind===2)return ['Wind complicates the comparison',context+'The reading alone cannot isolate the effect of the repair.','Add an independent leak test at the repaired source.']
 return [air===1?'Reduction plausible':'Reduction in doubt',context+'The monitor reading '+(air===1?'fell':'rose')+', but other sources or conditions may have contributed.','Add a separate test of the leak rate before attributing the change to the repair.']
 }}
]
if($('#demo')){
 let current=0,values=[]
 const tabs=[...document.querySelectorAll('[data-case]')]
 function render(){
 const e=examples[current]
 const [status,reason,next]=e.evaluate(values)
 $('#status').textContent=status.charAt(0).toUpperCase()+status.slice(1)
 $('#reason').textContent=reason.charAt(0).toUpperCase()+reason.slice(1)
 $('#next').textContent=next
 const [m,c,r]=values
 const count=Number(!!m)+Number(r===1||r===2)
 const total=(m?(c?3:1):0)+(r===3?Number(!!m):Number(!!r))
 const sourceLabel=r===3?(m?'Copy of A · '+e.rows[0][m+1]:'Copy unavailable without Meter A'):r?'Separate meter · same circuit and hour':'No second reading'
 if(current===1)$('#records .evidence:last-child small').textContent=sourceLabel
 const missing=e.rows.filter((row,i)=>!values[i]&&row[2]).map(row=>row[0].toLowerCase())
 const origin=[
 'The work order records an action. A test and an inspection can separately assess performance.',
 total+' available record'+(total===1?'':'s')+' · '+count+' independent measurement'+(count===1?'':'s')+(c&&m?' · Dashboard and AI summary share Meter A.':''),
 'A scan places a lot at the line. A weighing record links an addition to the batch.',
 'The pump log is upstream. The meter and field check describe the inlet.',
 'Weather adds context. A separate leak test checks the source itself.'
 ][current]
 $('#sources').textContent=origin+(current!==1&&missing.length?' Missing evidence — '+missing.join(', ')+'.':'')
 $('#proceed').href='pilot.html?type=direct&industry='+['equipment','energy','food','agriculture','climate'][current]+'#inquire'
 $('#proceed').textContent='Discuss this type of case'
 const mirrored=$('#mirror')
 if(mirrored)mirrored.textContent=values[1]&&values[0]?e.rows[0][values[0]+1]:'Unavailable'
 document.querySelectorAll('.choices button').forEach(b=>b.setAttribute('aria-pressed',values[b.dataset.row]===Number(b.dataset.value)))
 }
 function select(i){
 current=i
 const e=examples[i]
 values=e.initial.slice()
 tabs.forEach(b=>b.setAttribute('aria-pressed',i===Number(b.dataset.case)))
 $('#question').textContent=e.question
 $('.why').open=false
 $('#why').textContent=[
 'Closing a work order records an action. A test under comparable operating conditions tells you whether the repair changed performance.',
 'A dashboard can reproduce a meter reading exactly, even when the meter is wrong. Only a separate measurement can corroborate that reading here.',
 'A line scan records where a lot was present. A weighing record links it to a specific batch. That distinction matters when QA decides which other lots to trace.',
 'The pump log describes the supply end of the system. A field observation checks the delivery end. Even if both agree, they cannot establish coverage across the whole field.',
 'A monitor measures concentration at one location. The leak test measures the release at its source. Mixing these up can lead to an unsupported emissions report.'
 ][i]
 $('#hint').textContent=e.hint
 $('#records').innerHTML=e.rows.map(([label,detail,a,b],row)=>{
 const opts=current===1&&row===2?['Missing','Meter B · 44 kWh','Meter B · 61 kWh','Copy of A']:a?['Missing',a,b]:['Hidden','Shown']
 return '<div class="evidence"><div><strong>'+label+'</strong><small>'+detail+'</small></div>'+(a?'':'<b id="mirror"></b>')+'<div class="choices" role="group" aria-label="'+label+'">'+opts.map((o,j)=>'<button data-row="'+row+'" data-value="'+j+'">'+o+'</button>').join('')+'</div></div>'
 }).join('')
 render()
 }
 $('#records').onclick=e=>{const button=e.target.closest('button');if(!button)return;values[button.dataset.row]=Number(button.dataset.value);render()}
 $('#reset').onclick=()=>select(current)
 const industry=['equipment','energy','food','agriculture','climate']
 tabs.forEach(b=>b.onclick=()=>{
 const index=Number(b.dataset.case)
 select(index)
 const dest=new URL(location.href);dest.searchParams.set('industry',industry[index]);dest.hash='demo'
 if(location.protocol!=='file:')history.replaceState(null,'',dest)
 })
 const start=industry.indexOf(new URLSearchParams(location.search).get('industry'))
 select(start<0?4:start)
}
if($('#contact')){
 const f=$('#contact'), fields=f.elements, q=new URLSearchParams(location.search)
 const mode=q.get('type')
 if(['quality','workflow','embedded','direct'].includes(mode))fields.kind.value=mode
 const sample=examples[['equipment','energy','food','agriculture','climate'].indexOf(q.get('industry'))]
 function promptForCase(){
 fields.question.placeholder=sample&&fields.kind.value==='direct'?sample.question:({
  direct:'Which event are you trying to confirm? What evidence do you have?',
  workflow:'Which decision does your team review repeatedly?',
  quality:'What kind of investigation would you like to revisit?',
  embedded:'Which alert, recommendation or status should your product check?',
  other:'What decision are you facing? Which records could help?'
 })[fields.kind.value]
 }
 promptForCase()
 const draft=$('#draft'), msg=$('#feedback')
 const reset=()=>{msg.textContent='';draft.hidden=true;draft.textContent='';promptForCase()}
 f.oninput=reset
 fields.kind.onchange=reset
 function message(){
 for(const c of [fields.question,fields.person]){
  c.setCustomValidity(c.value.trim()?'':'Please enter a value.')
  c.oninput=()=>c.setCustomValidity('')
 }
 if(!f.reportValidity())return
 const service=fields.kind.selectedOptions[0].textContent
 const body=['Hello InvisiGlobe,',service,fields.question.value.trim(),[fields.person.value.trim(),fields.org.value.trim()].filter(Boolean).join('\n')].join('\n\n')
 return {body,subject:'InvisiGlobe | '+service}
 }
 f.onsubmit=e=>{
  e.preventDefault()
  const m=message()
  if(!m)return
  msg.textContent='Send the draft in your email app. If it didn’t open, copy the message and email contact@invisilead.ca.'
  window.location.href='mailto:contact@invisilead.ca?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.body)
 }
 $('#copy').onclick=async()=>{
  const m=message()
  if(!m)return
  try{
   await navigator.clipboard.writeText(m.body)
   msg.textContent='Copied. Paste into an email to contact@invisilead.ca and send it there.'
  }catch{
   draft.textContent=m.body;draft.hidden=false;draft.focus()
   window.getSelection().selectAllChildren(draft)
   msg.textContent='Copy the selected message and send it to contact@invisilead.ca.'
  }
 }
}
const track=$('.track')
if(track){
 const fit=()=>{
 const x=track.parentNode.clientWidth/1440,y=track.parentNode.clientHeight/260
 const size=window.innerWidth<=740?7:10
 track.style.transform='scale('+x+','+y+')'
 track.style.setProperty('--dot-w',size/x+'px')
 track.style.setProperty('--dot-h',size/y+'px')
 }
 fit();window.addEventListener('resize',fit)
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function motion(){
 track.classList.toggle('stop',paused)
 const btn=$('#pause');btn.textContent=paused?'▷':'Ⅱ';btn.title=paused?'Play animation':'Pause animation';btn.setAttribute('aria-label',btn.title)
 }
 $('#pause').onclick=()=>{paused=!paused;motion()};motion()
}
