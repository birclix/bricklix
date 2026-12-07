let scheduleDate='',scheduleView='Week',scheduleOwner='',scheduleStream='';
const plannerDate=(date,opts)=>new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{...opts,timeZone:'Asia/Karachi'});
const dayOffset=(date,step)=>new Date(Date.parse(date+'T12:00:00Z')+step*86400000).toISOString().slice(0,10);
const weekday=date=>(new Date(date+'T12:00:00Z').getUTCDay()+6)%7;
function moveSchedule(step){
 if(scheduleView==='Month'){
   const d=new Date(scheduleDate.slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+step);scheduleDate=d.toISOString().slice(0,10);
 }else scheduleDate=dayOffset(scheduleDate,step*(scheduleView==='Day'?1:7));
}
function deadlineLabel(t){
 return plannerDate(t.due,{day:'numeric',month:'short'})+(t.dueTime?' · '+t.dueTime+' PKT':' · End of day');
}
function updateTaskOwners(category){
 const owner=$('#entry select[name=owner]');if(!owner)return;
 const people=TEAM.filter(e=>e!==ACCOUNTS_MAILBOX||INVOICING.includes(category));
 const selected=INVOICING.includes(category)&&people.includes(ACCOUNTS_MAILBOX)?ACCOUNTS_MAILBOX:people.includes(owner.value)?owner.value:info.who;
 owner.innerHTML=opt(people,selected);
}
function deadlineRows(tasks){
 return tasks.length?tasks.map(trow).join(''):blank('No actions match these filters.');
}
function eventChip(t,showDate=false){
 const status=t.done?'done':taskOverdue(t)?'late':t.priority==='High'?'urgent':'active';
 return `<button class="plan-event ${status}" data-act="editTask" data-id="${E(t.d.id)}" data-task="${E(t.id)}">
   <span>${E(showDate?deadlineLabel(t):t.dueTime||'End of day')} ${t.done?'✓':''}</span>
   <strong>${E(t.title)}</strong><small>${E(name(t.owner))}</small>
 </button>`;
}
function monthGrid(tasks){
 const month=scheduleDate.slice(0,7), first=month+'-01', start=dayOffset(first,-weekday(first));
 const labels=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 return '<div class="plan-scroll"><div class="month-grid">'+labels.map(l=>'<div class="day-label">'+l.slice(0,3)+'</div>').join('')+
  Array.from({length:42},(_,i)=>{
   const date=dayOffset(start,i),due=tasks.filter(t=>t.due===date);
   return `<div class="month-cell ${date.startsWith(month)?'':'muted'} ${date===today()?'current':''}">
    <button class="day-num" aria-label="${E(plannerDate(date,{dateStyle:'full'}))}" data-act="plannerDay" data-date="${date}">${Number(date.slice(-2))}</button>
    ${due.slice(0,3).map(t=>eventChip(t)).join('')}
    ${due.length>3?`<button class="calendar-more" data-act="plannerDay" data-date="${date}">+${due.length-3} more</button>`:''}
   </div>`;
  }).join('')+'</div></div>';
}
function clockMinutes(date,at){return (at-Date.parse(date+'T00:00:00+05:00'))/60000;}
function localTimestamp(ms){return new Date(ms+5*3600000).toISOString().slice(0,16);}
function timeGrid(tasks){
 const dayOnly=scheduleView==='Day',first=dayOnly?scheduleDate:dayOffset(scheduleDate,-weekday(scheduleDate));
 const days=Array.from({length:dayOnly?1:7},(_,i)=>dayOffset(first,i));
 const clocks=days.map(date=>{
   const start=Date.parse(date+'T00:00:00+05:00'),end=start+86400000;
   return tasks.filter(t=>t.dueTime).flatMap(t=>{
    const w=taskWindow(t);const a=w.start,b=t.duration?w.end:w.end+60000;
    if(b<=start||a>=end)return [];
    return [{t,a:Math.max(a,start),b:Math.min(b,end),label:t.duration?localTimestamp(a).slice(11)+'–'+localTimestamp(b).slice(11):t.dueTime+' deadline'}];
   }).sort((a,b)=>a.a-b.a||b.b-a.b);
 });
 const active=clocks.flatMap((rows,i)=>rows.flatMap(x=>[clockMinutes(days[i],x.a),clockMinutes(days[i],x.b)]));
 const rangeStart=Math.max(0,Math.floor(Math.min(8*60,...active)/60));
 const rangeEnd=Math.min(24,Math.ceil(Math.max(19*60,...active)/60));
 const hourCount=rangeEnd-rangeStart;
 const headers=days.map(date=>`<button class="time-date ${date===today()?'current':''}" data-act="plannerDay" data-date="${date}"><small>${E(plannerDate(date,{weekday:'short'}))}</small><strong>${Number(date.slice(-2))}</strong></button>`).join('');
 const allDay=days.map(date=>'<div class="all-day">'+tasks.filter(t=>t.due===date&&!t.dueTime).map(t=>eventChip(t)).join('')+'</div>').join('');
 const hours=Array.from({length:hourCount},(_,i)=>`<span>${String(i+rangeStart).padStart(2,'0')}:00</span>`).join('');
 const columns=clocks.map((rows,i)=>{
  const lanes=[];
  const placed=rows.map(x=>{
    const lane=lanes.findIndex(end=>end<=x.a);const index=lane<0?lanes.length:lane;lanes[index]=Math.max(x.b,x.a+40*60000);
    return {...x,index};
  });
  const width=100/Math.max(lanes.length,1);
  const items=placed.map(x=>{
   const top=(clockMinutes(days[i],x.a)-rangeStart*60)/(hourCount*60)*100,height=(x.b-x.a)/60000/(hourCount*60)*100;
   return `<div class="scheduled-block" style="top:${top}%;height:${height}%;left:${x.index*width}%;width:${width}%"><button class="plan-event ${x.t.done?'done':taskOverdue(x.t)?'late':x.t.priority==='High'?'urgent':'active'}" data-act="editTask" data-id="${E(x.t.d.id)}" data-task="${E(x.t.id)}"><span>${E(x.label)}</span><strong>${E(x.t.title)}</strong></button></div>`;
  }).join('');
  const min=clockMinutes(days[i],Date.now());
  const marker=days[i]===today()&&min>=rangeStart*60&&min<rangeEnd*60?`<div aria-hidden="true" class="now-line" style="top:${(min-rangeStart*60)/(hourCount*60)*100}%"></div>`:'';
  return '<div class="time-column">'+items+marker+'</div>';
 }).join('');
 return `<div class="plan-scroll"><div class="time-grid ${dayOnly?'single':''}" style="--days:${days.length};--hours:${hourCount}">
   <div class="tz-label">PKT</div>${headers}
   <div class="tz-label">All-day</div>${allDay}
   <div class="hours">${hours}</div>${columns}
 </div></div>`;
}
function planner(tasks){
 scheduleDate ||= today();
 const current=tasks.filter(t=>(!scheduleOwner||t.owner===scheduleOwner)&&(!scheduleStream||workstream(t)===scheduleStream)&&
 (taskFilter==='All'||(taskFilter==='Completed'?t.done:!t.done&&(taskFilter!=='Overdue'||taskOverdue(t)))));
 const week=dayOffset(scheduleDate,-weekday(scheduleDate));
 const title=scheduleView==='Month'?plannerDate(scheduleDate,{month:'long',year:'numeric'}):
 scheduleView==='Day'?plannerDate(scheduleDate,{dateStyle:'full'}):
 scheduleView==='Week'?plannerDate(week,{day:'numeric',month:'short'})+' – '+plannerDate(dayOffset(week,6),{day:'numeric',month:'short',year:'numeric'}):'Deadline register';
 const filters=`<div class="planner-filters"><label>Status<select id="taskFilter">${opt(['Open','Overdue','Completed','All'],taskFilter)}</select></label>
 <label>Assignee<select id="plannerOwner"><option value="">Everyone</option>${opt(TEAM,scheduleOwner)}</select></label>
 <label>Workstream<select id="plannerStream"><option value="">All workstreams</option>${opt(WORKSTREAMS,scheduleStream)}</select></label>
 <label>Jump to date<input id="plannerDate" type="date" value="${E(scheduleDate)}"></label></div>`;
 const tools=`<div class="planner-toolbar"><div class="planner-paging">
   <button class="btn" data-act="plannerToday">Today</button><button class="icoBtn" data-act="plannerMove" data-step="-1" aria-label="Previous period">‹</button>
   <button class="icoBtn" data-act="plannerMove" data-step="1" aria-label="Next period">›</button><h2>${E(title)}</h2></div>
   <div class="planner-tabs" aria-label="Calendar view">${['Day','Week','Month','List'].map(v=>`<button data-act="plannerView" data-view="${v}" aria-pressed="${v===scheduleView}">${v}</button>`).join('')}</div></div>`;
 const overdue=tasks.filter(t=>taskOverdue(t)).length;
 const dueToday=tasks.filter(t=>!t.done&&t.due===today()).length;
 return head('Action planner','Schedule deliverables and view deadlines in Karachi time.',btn('New action item','newTask','plus',true))+
 `<div class="planner-counts"><span><strong>${tasks.filter(t=>!t.done).length}</strong> open</span><span><strong>${dueToday}</strong> due today</span><span><strong>${overdue}</strong> overdue</span></div>
 <section class="panel planner-panel">${tools}${filters}${scheduleView==='List'?deadlineRows(current):scheduleView==='Month'?monthGrid(current):timeGrid(current)}</section>`;
}
