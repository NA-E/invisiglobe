const $=s=>document.querySelector(s)
const menu=$('.menu')
function toggle(open){
 $('#links').classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggle(!$('#links').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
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
 {label:'Energy',question:'Did the building use 44 kWh in one hour?',hint:'Two displays can agree because they use the same meter. Try adding a reading from a separate meter.',rows:[
 ['Meter A','Original reading','44 kWh','61 kWh'],['Dashboard','Repeats Meter A'],['Reference reading','Same circuit and hour','44 kWh','61 kWh']],
 initial:[1,1,0],evaluate:([meter,show,ref])=>{
 let note=show&&meter?'The dashboard repeats Meter A. ':''
 if(meter===2||ref===2)return ['Contradicted',note+(meter&&ref&&meter!==ref?'The meters differ by 17 kWh. Neither reading alone resolves the discrepancy.':'A reading of 61 kWh conflicts with the reported 44 kWh.'),'Check meter calibration and confirm both reporting intervals.']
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
 $('#proceed').href='pilot.html?type=direct&industry='+['equipment','energy','food','agriculture'][current]+'#inquire'
 $('#proceed').textContent='Request a similar assessment'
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
 'The pump log describes the supply end of the system. A field observation checks the delivery end. Even if both agree, they cannot establish coverage across the whole field.'
 ][i]
 $('#hint').textContent=e.hint
 $('#records').innerHTML=e.rows.map(([label,detail,a,b],row)=>{
 const opts=a?['Missing',a,b]:['Hidden','Shown']
 return '<div class="evidence"><div><strong>'+label+'</strong><small>'+detail+'</small></div>'+(a?'':'<b id="mirror"></b>')+'<div class="choices" role="group" aria-label="'+label+'">'+opts.map((o,j)=>'<button data-row="'+row+'" data-value="'+j+'">'+o+'</button>').join('')+'</div></div>'
 }).join('')
 render()
 }
 $('#records').onclick=e=>{const button=e.target.closest('button');if(!button)return;values[button.dataset.row]=Number(button.dataset.value);render()}
 $('#reset').onclick=()=>select(current)
 const industry=['equipment','energy','food','agriculture']
 tabs.forEach(b=>b.onclick=()=>{
 const index=Number(b.dataset.case)
 select(index)
 const dest=new URL(location.href);dest.searchParams.set('industry',industry[index]);dest.hash='demo'
 history.replaceState(null,'',dest)
 })
 const start=industry.indexOf(new URLSearchParams(location.search).get('industry'))
 select(start<0?2:start)
}
if($('#contact')){
 const form=$('#contact'),fields=form.elements
 const type=new URLSearchParams(location.search).get('type'); if(['quality','embedded','direct','workflow'].includes(type))fields.kind.value=type
 const ex=examples[['equipment','energy','food','agriculture'].indexOf(new URLSearchParams(location.search).get('industry'))]
 if(ex)fields.question.placeholder='For example, '+ex.question.charAt(0).toLowerCase()+ex.question.slice(1)
 form.oninput=()=>{$('#send').hidden=true;$('#draft').textContent=''}
 form.onsubmit=e=>{
 e.preventDefault()
 const kind=fields.kind.selectedOptions[0].textContent
 const body='Hello InvisiGlobe,\n\nI’m interested in '+({direct:'a verification assessment',quality:'the three-week quality investigation pilot',workflow:'a workflow pilot',embedded:'a technical feasibility review',other:'discussing verification with your team'})[fields.kind.value]+'.\n\n'+(ex&&fields.kind.value==='direct'?ex.label+' review — ':'')+fields.question.value.trim()+'\n\n'+fields.person.value.trim()+'\n'+fields.org.value.trim()
 $('#draft').textContent=body;$('#send').hidden=false
 $('#compose').href='mailto:contact@invisilead.ca?subject='+encodeURIComponent('InvisiGlobe | '+kind)+'&body='+encodeURIComponent(body)
 $('#copy').textContent='Copy message'
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(body);$('#copy').textContent='Copied'}catch{window.getSelection().selectAllChildren($('#draft'));$('#copy').textContent='Text selected — copy manually'}}
 $('#send').scrollIntoView({block:'nearest'})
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
