function settings(){
 const x=info.integration||{},admin=info.role==='Administrator';
 const cal=x.calendar?'https://calendar.google.com/calendar/u/0/r?cid='+encodeURIComponent(x.calendar):'';
 const date=x.lastRun?new Date(x.lastRun).toLocaleString('en-PK',{timeZone:'Asia/Karachi',dateStyle:'medium',timeStyle:'short'}):'Awaiting first sync';
 const rows=(info.people||[]).map(e=>'<div class="listline section"><span class="row"><span class="person">'+E(initials(e))+'</span>'+E(e)+'</span></div>').join('');
 return head('Connections','Manage Gmail, Drive, Calendar and account access.')+integrationStatus()+
 '<section class="panel pad"><h2>Equipment &amp; support</h2><p>Customer equipment, service tickets and employee assignments.</p><a class="btn primary" href="/api/portal">Open support workspace</a></section>'+
 (new URLSearchParams(location.search).get('connection')==='failed'?'<p class="notice error">Google Workspace did not grant the requested permissions. Connect again as support@bricklix.com and review the access screen.</p>':'')+
 '<div class="wsGrid">'+
 '<section class="panel pad"><h2>Access &amp; identity</h2><p>'+pill(info.role||'Operator','p4')+'</p><p>Signed in as <strong>'+E(info.currentUser||'')+'</strong>.</p><p>Access requires a verified Google Workspace account on the approved Bricklix team.</p>'+
 '<form action="/api/logout" method="post"><button class="btn" type="submit">Sign out</button></form></section>'+
 '<section class="panel pad"><h2>Calendar &amp; reminders</h2><p>'+pill(x.connected&&cal?'Connected':'Setup required',x.connected&&cal?'p4':'p2')+'</p>'+
 '<p>Set a shared calendar for action item deadlines. The daily digest runs after 9 a.m. Karachi time.</p>'+
 (x.sender?'<p>Sender '+E(x.sender)+'</p>':'')+
 (cal?'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+E(cal)+'">Open calendar</a>':'')+
 (admin?''+
 '<form id="calendarSetup" class="section"><label class="field">Shared calendar ID<input required name="calendar" placeholder="Calendar ID from Google Calendar settings" value="'+E(x.calendar||'')+'"></label><button class="btn section" type="submit">Save calendar</button></form>'+
 (x.connected&&cal?btn('Sync calendar now','syncCalendar','calendar'):''):'')+
 '<p>Last run � '+E(date)+'</p>'+(x.failure?'<p class="notice error">'+E(x.failure)+'</p>':'')+'</section>'+
 '<section class="panel pad"><h2>Team directory</h2><p>Support receives queries. Accounts handles client and vendor invoicing. Personal Bricklix accounts own their assigned work.</p>'+rows+'</section>'+
 '<section class="panel pad"><h2>ChatGPT connection</h2><p>'+pill(info.assistant?'Connected':'Available',info.assistant?'p4':'p2')+'</p>'+
 '<p>Connect Bricklix as a custom ChatGPT app using OAuth. Approve access with your own Bricklix email.</p><p><code>'+E(location.origin+'/mcp')+'</code></p>'+
 (info.assistant?'<form action="/api/mcp-revoke" method="post"><button class="btn" type="submit">Disconnect ChatGPT</button></form>':'')+'</section>'+
 '<section class="panel pad"><h2>Company journal</h2><p>Export your history or restore a Bricklix journal from the earlier Google workspace.</p>'+
 (admin?'<div class="actions">'+btn('Export journal','backup','download')+
 '<label class="btn">Restore into empty workspace<input id="restore" type="file" accept=".json" hidden></label></div>':'<p>Journal export and restore are available to administrators.</p>')+
 '<div class="section">'+btn('Refresh company data','refresh')+'</div></section></div>'+
 (commercial.state?'<details class="panel pad section"><summary>Drive folder status and archive tools</summary>'+sourceSettings(commercial.state)+archiveSection(commercial.state)+analysisImport()+'</details>':'');
}
document.addEventListener('submit',async e=>{
 if(e.target.id!=='calendarSetup')return;
 e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;
 try{const calendar=new FormData(e.target).get('calendar');await call('saveIntegration',{calendar});await refresh();toast('Calendar saved.');}
 catch(ex){toast(ex.message);}finally{b.disabled=false;}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act="syncCalendar"]');if(!b)return;
 b.disabled=true;try{const r=await call('syncCalendar',{});await refresh();toast(r.failure||r.skipped||r.scheduled+' calendar events updated.');}
 catch(ex){toast(ex.message);}finally{b.disabled=false;}
});



