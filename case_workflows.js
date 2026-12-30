/* PayPro Cases: shared workflow library (Case app, New Case dashboard, Client Profile "+ New Case").
   Lives next to the HTML files on GitHub Pages (Live). Edit the workflows here; every app picks them up.
   - BOARDS: column ids per case board
   - TYPES:  one workflow per case type (sections per role, steps, fields, due date rule)
   - engine: evaluate a case's checklist state, who owns it next, progress %
   - New Case form (mountNewCase) used by the dashboard widget and the Client Profile button
   Checklist column holds compact JSON: {v:1,t:typeId,s:{step:[userId,min36]},n:{step:[..]},a:{answer},f:{step:[..]},o:{step:userId}}
   (s = done, n = not needed, a = one-click answers, f = field changed after sign-off, o = checked by an admin for someone else) */
(function(){
'use strict';
const PC = window.PAYPRO_CASES = {};
PC.VERSION = '2026-12-29';

/* ================= PEOPLE / ROLES ================= */
PC.PEOPLE = { dan:16106237, randy:37035167, dylan:64561466, britta:77662697, mark:62652329 };
PC.TAX_TEAM = 1080744;
PC.ADMINS = ['77662697','16106237'];                       // can check any step (logged) and undo sign-offs (plus monday admins)
PC.ROLES = {
  am:   { label:'Case Owner',      color:'#579bfc' },      // whoever owns the case (picked on the New Case form, defaults to the submitter)
  own:  { label:'Case Owner',      color:'#579bfc' },      // whoever is Owner (Professional Services)
  any:  { label:'Submitter',       color:'#579bfc' },      // whoever created the case
  csm:  { label:'CS Manager',      color:'#9d50dd', person:PC.PEOPLE.dan },
  mgr:  { label:'Manager',         color:'#9d50dd', person:PC.PEOPLE.dan },
  fin:  { label:'Finance',         color:'#00a9a5', person:PC.PEOPLE.randy },
  ctl:  { label:'Controller',      color:'#e2445c', person:PC.PEOPLE.dylan },
  tax:  { label:'Tax',             color:'#ff7575', team:PC.TAX_TEAM },
  peer: { label:'Peer Review',     color:'#cab641', person:PC.PEOPLE.britta },
  save: { label:'Retention Save',  color:'#ff6d3b' }       // Dan or Mark, picked by the AM in step 1
};
PC.AM_SIDE = ['am','own','any'];                            // Status = In Progress when it's their turn, else Waiting on Internal

/* ================= CLIENTS ================= */
PC.CLIENTS_BOARD = 18424452825;
PC.CLIENT_COLS = { legal:'text_mm6eqhny', platform:'color_mm6dk4m', am:'multiple_person_mm6dazw3', contacts:'account_contact', status:'color_mm6dbe3s' };
PC.CONTACTS_BOARD = 18424452841;
PC.CONTACT_COLS = { email:'contact_email', phone:'contact_phone', title:'text_mm6dzz4j' };

/* ================= BOARDS ================= */
const common = (o)=>Object.assign({ open:'Open' }, o);
PC.BOARDS = {
  sa: common({ id:18444101210, name:'Service Activity', short:'Service Activity',
    cols:{ client:'board_relation_mma1vrh5', legal:'lookup_mma16db8', platform:'lookup_mma1a905', am:'lookup_mma1f1vf', contacts:'board_relation_mma1cza1',
      code:'text_mma1s2kn', caseType:'color_mma1evx', status:'color_mma1y9zj', priority:'color_mma1dkrk', owner:'multiple_person_mma1phk', created:'pulse_log_mma1zv2y',
      due:'date_mma12vkf', closed:'date_mma1qg5z', files:'file_mma167ka', updated:'pulse_updated_mma14jb1', desc:'long_text_mma16ttn', res:'long_text_mma19pa9',
      days:'formula_mma1q4zw', time:'duration_mma11k3g', apBy:'multiple_person_mmagf730', apAt:'date_mmagh8cn', checklist:'long_text_mmagt80g', progress:'numeric_mmagy4g6', timer:'color_mmag19jk' },
    fields:{ caused:'dropdown_mma1ztfw', amount:'numeric_mma19se7', eff:'date_mma1c7xj', sdachN:'boolean_mmahm3ck' },
    details:{ title:'📋 Other Information', keys:['caused','amount','eff','sdachN'] } }),
  ach: common({ id:18443946006, name:'ACH Reversals', short:'ACH Reversal',
    cols:{ client:'board_relation_mma1qhk', legal:'lookup_mm9zzdwk', platform:'lookup_mm9z9ftb', am:'lookup_mma0qjdc', contacts:'board_relation_mma0x7r8',
      code:'text_mm9zfabe', status:'color_mm9zp27f', priority:'color_mm9zz0x0', owner:'multiple_person_mm9zcxky', created:'pulse_log_mm9z3q33', due:'date_mm9zeckh',
      closed:'date_mm9zjvtk', files:'file_mm9ztp66', updated:'pulse_updated_mm9z7dmv', desc:'long_text_mm9ze9pq', res:'long_text_mma0mfqz', days:'formula_mm9zcsk8',
      time:'duration_mm9zcq99', apBy:'multiple_person_mm9zbpd0', apAt:'date_mmag3j3y', checklist:'long_text_mmagm0dw', progress:'numeric_mmagbwg5', timer:'color_mmagtmg7' },
    fields:{ reason:'dropdown_mm9z118j', caused:'dropdown_mm9zn767', emp:'text_mm9zz8g7', amount:'numeric_mm9z9fr4', two:'dropdown_mma0tncn', check:'date_mm9zf3ss',
      bdays:'formula_mma0m44s', pulled:'date_mma07vxn', funds:'dropdown_mm9zbxjh', returned:'date_mma0gpr7', fee:'numeric_mm9zjt4m', invoice:'date_mma0mtb1' },
    details:{ title:'💸 Reversal Details', keys:['reason','caused','emp','amount','check','bdays','two','funds','pulled','fee','returned','invoice'] } }),
  sp: common({ id:18443946029, name:'Stop Payment Requests', short:'Stop Payment',
    cols:{ client:'board_relation_mma1q0sg', legal:'lookup_mma0nfv8', platform:'lookup_mma016a9', am:'lookup_mma0ks1c', contacts:'board_relation_mma0etdg',
      code:'text_mm9zrxcv', status:'color_mm9z5s7a', priority:'color_mm9zm47e', owner:'multiple_person_mm9zfkn5', created:'pulse_log_mm9z42zg', due:'date_mm9zjn73',
      closed:'date_mm9zpnkf', files:'file_mm9zbxqp', updated:'pulse_updated_mm9z9ef7', desc:'long_text_mm9znfc3', res:'long_text_mma0pp3e', days:'formula_mma0cc0k',
      time:'duration_mm9zhm81', apBy:'multiple_person_mmagczwh', apAt:'date_mmagrbef', checklist:'long_text_mmag95n1', progress:'numeric_mmaggwk8', timer:'color_mmagpjja' },
    fields:{ chk:'text_mma0p05z', amount:'numeric_mma092hv', payee:'text_mma0b801', check:'date_mma0tsy3', cstatus:'dropdown_mma0e41b', void:'dropdown_mma0q6kd',
      outcome:'dropdown_mma0fe3a', fee:'numeric_mma077pb' },
    details:{ title:'🧾 Check Details', keys:['chk','amount','payee','check','cstatus','outcome','void','fee'] } }),
  ex: common({ id:18443946032, name:'Expedited Processing', short:'Expedited Processing',
    cols:{ client:'board_relation_mma1x9mr', legal:'lookup_mma0tt7p', platform:'lookup_mma0qw29', am:'lookup_mma0fzbc', contacts:'board_relation_mma0xebb',
      code:'text_mm9zw6dz', status:'color_mm9zs673', priority:'color_mm9zrs8p', owner:'multiple_person_mma0st4v', created:'pulse_log_mma0h6rr', due:'date_mma0g38t',
      closed:'date_mma0m27q', files:'file_mma0nw32', updated:'pulse_updated_mma0k74m', desc:'long_text_mma0nkgt', res:'long_text_mma0aqq2', days:'formula_mma0c8cf',
      time:'duration_mma0tmba', apBy:'multiple_person_mma02pfr', apAt:'date_mmagfx8h', checklist:'long_text_mmag2jaz', progress:'numeric_mmag75bk', timer:'color_mmagt76w' },
    fields:{ etype:'dropdown_mma0hgcx', reason:'text_mma082gt', caused:'dropdown_mma0ef92', check:'date_mma08myc', approved:'dropdown_mma0b7z9', sdach:'dropdown_mma0hh5g',
      courier:'dropdown_mma0w1ay', print:'dropdown_mma0zyfh', corder:'text_mma06fy0', ccost:'numeric_mma04rem', fee:'numeric_mma0j4fj' },
    details:{ title:'⚡ Expedite Details', keys:['etype','reason','caused','check','sdach','courier','print','corder','ccost','fee','approved'] } }),
  ps: common({ id:18443946033, name:'Professional Services', short:'Professional Services',
    cols:{ client:'board_relation_mma1cm35', legal:'lookup_mma04rb2', platform:'lookup_mma0hhaa', am:'lookup_mma0drjv', contacts:'board_relation_mma0qb97',
      code:'text_mma0gf1s', status:'color_mma0r2vm', priority:'color_mma0hge0', owner:'multiple_person_mma0v7ca', created:'pulse_log_mma08b10', due:'date_mma0mmjp',
      closed:'date_mma0wwe3', files:'file_mma0sb76', updated:'pulse_updated_mma01qxf', desc:'long_text_mma0rhrc', res:'long_text_mma0ggw5', days:'formula_mma0e1c3',
      time:'duration_mma0zj71', apBy:'multiple_person_mmag6k9z', apAt:'date_mmag206k', checklist:'long_text_mmagqhq2', progress:'numeric_mmagrfvt', timer:'color_mmaghb48' },
    fields:{ rtype:'dropdown_mma02tqt', vendor:'text_mma02n7k', scope:'dropdown_mma0pjkg', billable:'dropdown_mma0yq9j', hours:'numeric_mma0q3jj', bill:'numeric_mma0pmb6' },
    details:{ title:'🛠️ Request Details', keys:['rtype','scope','hours','vendor','billable','bill'] } })
};
PC.boardByKey = k => PC.BOARDS[k];
PC.boardById = id => { for(const k in PC.BOARDS) if(String(PC.BOARDS[k].id)===String(id)) return Object.assign({key:k},PC.BOARDS[k]); return null; };
PC.colId = (board,key) => (board.fields&&board.fields[key]) || (board.cols&&board.cols[key]) || null;

/* ================= WORKFLOWS =================
   section: { id, role, n, cond?(c), condText?, steps }
   step:    { id, n, det?, fields?:[keys], req?:[keys], auto?:true (checks itself when its required fields are filled),
              sign?:'confirmation text', approval?:true (fills Approved By/At), optional?:true (Not needed button),
              cond?(c), condText?, ask?:[{k,t,o,must?,mustMsg?,showIf?(c)}], block?(c)->message, after?:stepId,
              decision?:[{l,set:{key:value},approval?}] (sign-off with a choice), sop?:url }
   c = { v:{key:text}, a:{answers}, bd:business days past check date (ACH) }
   due: { bd:n } business days from creation · { field:'key', else:n } · { field:'due' } (asked on the form) */
const YES = v => String(v||'')==='Yes';
const NO  = v => String(v||'')==='No';
const logStep = (o)=>Object.assign({ id:'log', n:'Log the request', auto:true }, o);
const closeStep = { id:'close', n:'Close the case', det:'Sets Status to Done. Date Closed fills in automatically.' };
PC.TYPES = [
  /* ---------- ACH Reversals ---------- */
  { id:'ach', name:'ACH Reversal', board:'ach', due:{bd:1}, nameFrom:['emp'],
    sections:[
      { id:'am1', role:'am', n:'Log & notify', steps:[
        logStep({ det:'Filled from the New Case form. Edit anything here; it saves to the board.', fields:['reason','caused','emp','amount','check','two'], req:['reason','caused','emp','amount','check'],
          block:c=>c.bd!=null&&c.bd>5?'Past the 5-day bank limit: the bank won’t allow this reversal.':null }),
        { id:'sent', n:'Confirm the ACH file has been sent', det:'If it hasn’t gone out yet, cancel this case and ask Finance to pull the entries instead.',
          ask:[{k:'sent',t:'ACH file sent?',o:['Yes','No'],must:'Yes',mustMsg:'The file hasn’t gone out: cancel this case and ask Finance to pull the entries.'}] },
        { id:'void', n:'Void the check in iSolved' },
        { id:'notify', n:'Notify the client', det:'Reversals aren’t guaranteed (about 5 banking days). $50 fee if client error, $0 if PayPro caused; get fee approval in writing (log it in Emails & Activities).', fields:['fee'] }]},
      { id:'csm', role:'csm', n:'Late-request approval', cond:c=>c.bd!=null&&c.bd>2&&c.bd<=5, condText:'Only if 3–5 business days past check date', steps:[
        { id:'late', n:'Approve the late reversal', det:c=>`${c.bd} business days past check date.`, sign:'I approve this reversal past 2 business days.', approval:true }]},
      { id:'fin1', role:'fin', n:'Send the reversal', steps:[
        { id:'pull', n:'Send the manual ACH reversal', fields:['pulled'], req:['pulled'], auto:true }]},
      { id:'ctl', role:'ctl', n:'Confirm funds', steps:[
        { id:'funds', n:'Confirm whether funds came back', det:'If they didn’t, the client has to recover it from the employee (the AM tells them at close-out).', fields:['funds'], req:['funds'],
          sign:'I confirm the reversal result is recorded correctly.', approval:true }]},
      { id:'fin2', role:'fin', n:'Return funds to the client', cond:c=>!NO(c.v.funds), condText:'Only if funds returned', steps:[
        { id:'ret', n:'Manual ACH to the company account', fields:['returned'], req:['returned'], auto:true }]},
      { id:'am2', role:'am', n:'Close out', steps:[
        { id:'tell', n:'Tell the client the outcome', det:c=>NO(c.v.funds)?'Funds did NOT come back: the client must recover it from the employee.':'Funds were returned to the company account.' },
        { id:'inv', n:'Verify fee on invoice', fields:['invoice'], req:['invoice'], cond:c=>Number(String(c.v.fee||'').replace(/[^0-9.]/g,''))>0, condText:'Only if Fee > $0' },
        closeStep ]}
    ]},
  /* ---------- Stop Payment Requests ---------- */
  { id:'sp', name:'Stop Payment', board:'sp', due:{bd:0}, nameFrom:['payee'],
    sections:[
      { id:'am1', role:'am', n:'Log the request', steps:[
        logStep({ fields:['chk','amount','payee','check','void'], req:['chk','amount','payee','check'] })]},
      { id:'ctl', role:'ctl', n:'Check & stop', steps:[
        { id:'cst', n:'Check the status (Busey report)', fields:['cstatus'], req:['cstatus'], auto:true, det:'If Cashed: send the check image to the AM/client; the stop and refund steps skip.' },
        { id:'stop', n:'Place the stop payment', cond:c=>c.v.cstatus!=='Cashed', condText:'Only if Outstanding', det:'Attach the bank confirmation to Files.', sign:'I placed the stop payment with the bank.', approval:true },
        { id:'tellam', n:'Notify AM & client' }]},
      { id:'fin', role:'fin', n:'Refund', cond:c=>c.v.cstatus!=='Cashed', condText:'Only if Outstanding', steps:[
        { id:'refund', n:'Return funds by manual ACH', fields:['outcome'], req:['outcome'], auto:true }]},
      { id:'am2', role:'am', n:'Close out', steps:[
        { id:'void', n:'Void the check in iSolved', cond:c=>YES(c.v.void), condText:'Only if Void Through Payroll = Yes' },
        { id:'fee', n:'Bill the stop payment fee', fields:['fee'], optional:true, det:'Mark Not needed if no fee applies.' },
        closeStep ]}
    ]},
  /* ---------- Expedited Processing ---------- */
  { id:'ex', name:'Expedited Processing', board:'ex', due:{field:'check'}, nameFrom:['etype'],
    sections:[
      { id:'am1', role:'am', n:'Log the request', steps:[
        logStep({ fields:['etype','check','reason','caused','sdach','courier','print'], req:['etype','check','caused','sdach','courier'] })]},
      { id:'mgr', role:'mgr', n:'Approval', cond:c=>!NO(c.v.sdach), condText:'Only if Same Day ACH', steps:[
        { id:'appr', n:'Approve or decline', det:'Approved: rebuild the payroll calendar and add notes. Declined: the AM calls the client and closes the case.',
          decision:[{l:'Approve',set:{approved:'Yes'},approval:true},{l:'Decline',set:{approved:'No'}}], sign:'I reviewed this Same Day ACH request.' }]},
      { id:'am2', role:'am', n:'Prepare & process', cond:c=>!NO(c.v.approved), condText:'Skipped if declined', steps:[
        { id:'courier', n:'Schedule the courier', fields:['corder','ccost'], req:['corder','ccost'], auto:true, cond:c=>YES(c.v.courier), condText:'Only if Courier = Yes' },
        { id:'bill', n:'Bill the client', fields:['fee'], req:['fee'], cond:c=>c.v.caused!=='PayPro', condText:'Skipped if PayPro caused it', det:'Same Day ACH $150, One-Day $100, courier = cost + 20%.' },
        { id:'proc', n:'Process & approve the payroll', after:'bill' }]},
      { id:'fin', role:'fin', n:'Same Day ACH', cond:c=>YES(c.v.sdach)&&!NO(c.v.approved), condText:'Only if Same Day ACH', steps:[
        { id:'sdach', n:'Send the Same Day ACH' }]},
      { id:'am3', role:'am', n:'Close out', steps:[
        { id:'tell', n:'Notify the client', det:c=>NO(c.v.approved)?'Declined: call the client.':'Include the courier order # if delivered.' },
        closeStep ]}
    ]},
  /* ---------- Professional Services ---------- */
  { id:'ps', name:'Professional Services', board:'ps', due:{bd:10}, ownerPick:true, nameFrom:['rtype'],
    sections:[
      { id:'own1', role:'own', n:'Scope', steps:[
        logStep({ fields:['rtype','vendor'], req:['rtype'] }),
        { id:'scope', n:'Scope & estimate', fields:['scope','hours','billable'], req:['scope','hours','billable'], auto:true },
        { id:'appr', n:'Client approves the estimate', cond:c=>YES(c.v.billable), condText:'Only if Billable = Yes', det:'Client replies in writing (logged in Emails & Activities) before work starts.' }]},
      { id:'own2', role:'own', n:'Do the work', steps:[
        { id:'work', n:'Do the work', det:'Use the ⏱ timer in the header so Time Tracking shows actual hours.',
          ask:[{k:'paytax',t:'Does this change how pay or taxes calculate?',o:['Yes','No']},
               {k:'peer',t:'Send to Britta for peer review?',o:['Send to Britta','Not needed'],showIf:c=>YES(c.a.paytax)}] }]},
      { id:'peer', role:'peer', n:'Peer review (optional)', cond:c=>c.a.peer==='Send to Britta', condText:'Only if sent for peer review', steps:[
        { id:'review', n:'Review / test before go-live', sign:'I reviewed and tested this change.', approval:true }]},
      { id:'own3', role:'own', n:'Close out', steps:[
        { id:'signoff', n:'Client sign-off', det:'Client confirms it’s what they wanted (email).' },
        { id:'bill', n:'Bill', fields:['bill'], req:['bill'], cond:c=>YES(c.v.billable), condText:'Only if Billable = Yes' },
        closeStep ]}
    ]},
  /* ---------- Service Activity (one workflow per Case Type) ---------- */
  { id:'bank', name:'Company Bank Change', board:'sa', caseType:'Company Bank Change', due:{field:'eff',else:2},
    sections:[
      { id:'am1', role:'am', n:'Log & update', steps:[
        logStep({ det:'Upload the signed form and the voided check (or bank letter). The request must come from an authorized contact. No account numbers in any text box.', fields:['eff'], req:['desc','files'] }),
        { id:'isolved', n:'Update iSolved' }]},
      { id:'csm', role:'csm', n:'Verify', steps:[
        { id:'verify', n:'Verify the new account', sign:'I verified the new bank account against the signed form and voided check.', approval:true }]},
      { id:'am2', role:'am', n:'Confirm', steps:[{ id:'confirm', n:'Confirm with the client' }, closeStep ]}
    ]},
  { id:'obc', name:'Ongoing Billing Change', board:'sa', caseType:'Ongoing Billing Change', due:{field:'eff',else:5},
    sections:[
      { id:'am1', role:'am', n:'Log', steps:[
        logStep({ det:'Old vs new, and why.', fields:['amount','eff'], req:['desc'], ask:[{k:'disc',t:'Discount, pricing exception or removal?',o:['Yes','No']}] })]},
      { id:'csm', role:'csm', n:'Approve', cond:c=>!NO(c.a.disc), condText:'Only if discount, exception or removal', steps:[
        { id:'appr', n:'Approve the billing change', sign:'I approve this billing change.', approval:true }]},
      { id:'am2', role:'am', n:'Update', steps:[{ id:'isolved', n:'Update billing in iSolved' },{ id:'verify', n:'Verify on the next invoice' }, closeStep ]}
    ]},
  { id:'otb', name:'One-Time Billing Adjustment', board:'sa', caseType:'One-Time Billing Adjustment', due:{bd:3},
    sections:[
      { id:'am1', role:'am', n:'Adjust', steps:[
        logStep({ det:'Charge or refund, and the invoice #.', fields:['amount'], req:['desc'] }),
        { id:'isolved', n:'Add one-time billing in iSolved' },{ id:'verify', n:'Verify the invoice' }, closeStep ]}
    ]},
  { id:'corr', name:'Correction / Same Day ACH Payroll', board:'sa', caseType:'Correction Payroll', due:{field:'eff',else:1,ifField:{k:'sdachN',v:'Yes',bd:0}},
    sections:[
      { id:'am1', role:'am', n:'Build', steps:[
        logStep({ det:'Type, employees, direct deposit vs live check.', fields:['eff','sdachN'], req:['desc','eff'] }),
        { id:'build', n:'Build & submit in iSolved' },
        { id:'fee', n:'Bill the fee', fields:['amount'], optional:true, det:'Mark Not needed if no fee applies.' }]},
      { id:'fin', role:'fin', n:'Send funds', cond:c=>c.v.sdachN==='Yes', condText:'Only if Same Day ACH Needed is checked', steps:[{ id:'funds', n:'Process & send funds (Same Day ACH)' }]},
      { id:'am2', role:'am', n:'Confirm', steps:[{ id:'confirm', n:'Confirm with the client' }, closeStep ]}
    ]},
  { id:'lnc', name:'Legal Name Change', board:'sa', caseType:'Legal Name Change', due:{bd:10},
    sections:[
      { id:'am1', role:'am', n:'Update', steps:[
        logStep({ det:'IRS name-change letter in Files.', fields:['eff'], req:['desc'] }),
        { id:'isolved', n:'Update iSolved' },{ id:'monday', n:'Update monday', det:'Legal Name on the Clients board.' }]},
      { id:'tax', role:'tax', n:'Tax review', steps:[{ id:'tax', n:'Review the legal name in iSolved' }]},
      { id:'fin', role:'fin', n:'Bank enrollment', steps:[{ id:'ach', n:'Send the new ACH enrollment to Busey' }]},
      { id:'am2', role:'am', n:'Confirm', steps:[{ id:'confirm', n:'Confirm with the client' }, closeStep ]}
    ]},
  { id:'inact', name:'Inactive / Zero Payroll', board:'sa', caseType:'Inactive / Zero Payroll', due:{field:'eff',else:5},
    sections:[
      { id:'am1', role:'am', n:'Update', steps:[
        logStep({ fields:['eff'], req:['desc'], ask:[{k:'dir',t:'Which way?',o:['Going inactive','Coming back']}] }),
        { id:'off', n:'Update status in iSolved', cond:c=>c.a.dir==='Going inactive', condText:'If going inactive' },
        { id:'on', n:'Confirm company details + pay group & schedule', cond:c=>c.a.dir==='Coming back', condText:'If coming back' },
        { id:'bill', n:'Update billing' }]},
      { id:'csm', role:'csm', n:'Company review', cond:c=>c.a.dir!=='Going inactive', condText:'If coming back', steps:[
        { id:'review', n:'Company review', sign:'I reviewed the company setup before it runs payroll again.', approval:true }]},
      { id:'am2', role:'am', n:'Close out', steps:[ closeStep ]}
    ]},
  { id:'garn', name:'Garnishment Setup', board:'sa', caseType:'Garnishment Setup', due:{field:'due'}, dueLabel:'Due Date (answer deadline)',
    sections:[
      { id:'am1', role:'am', n:'Set up', steps:[
        logStep({ n:'Log the order', det:'Order in Files; Due Date = answer deadline.', fields:['due','eff'], req:['desc','due'], ask:[{k:'remit',t:'Does PayPro remit?',o:['Yes','No']}] }),
        { id:'review', n:'Review the order' },{ id:'isolved', n:'Set up in iSolved' }]},
      { id:'fin', role:'fin', n:'First remittance', cond:c=>!NO(c.a.remit), condText:'If PayPro remits', steps:[{ id:'remit', n:'Confirm the first remittance' }]},
      { id:'am2', role:'am', n:'Close out', steps:[{ id:'notify', n:'Notify the client' }, closeStep ]}
    ]},
  { id:'err', name:'Service Error / Incident', board:'sa', caseType:'Service Error / Incident', due:{bd:1},
    sections:[
      { id:'any', role:'any', n:'Log it', steps:[ logStep({ n:'Log it', fields:['caused','amount','priority'], req:['desc'] }) ]},
      { id:'mgr1', role:'mgr', n:'Assess', steps:[{ id:'assess', n:'Assess severity', fields:['priority'] }]},
      { id:'am', role:'am', n:'Fix', steps:[
        { id:'fix', n:'Fix it', det:'Open related cases (ACH Reversal, Correction Payroll…) as needed.' },
        { id:'notify', n:'Notify the client', optional:true, det:'Mark Not needed if there was no client impact.' }]},
      { id:'mgr2', role:'mgr', n:'Root cause', steps:[
        { id:'root', n:'Root cause & prevention', det:'Write it in Resolution.', sign:'Root cause and prevention are documented.', approval:true }, closeStep ]}
    ]},
  { id:'ret', name:'Retention Risk', board:'sa', caseType:'Retention Risk', due:{bd:3},
    sections:[
      { id:'am1', role:'am', n:'Log', steps:[
        logStep({ n:'Log what you’re seeing', req:['desc'], ask:[{k:'saver',t:'Who works the save?',o:['Daniel Bratta','Mark Cohen']}] })]},
      { id:'save', role:'save', n:'Work the save', steps:[
        { id:'save', n:'Work the save' },{ id:'outcome', n:'Record the outcome', det:'Write it in Resolution.', ask:[{k:'kept',t:'Outcome',o:['Kept','Lost']}] }]},
      { id:'am2', role:'am', n:'Close out', steps:[
        { id:'term', n:'Open a Terminations case', cond:c=>c.a.kept==='Lost', condText:'If lost' }, closeStep ]}
    ]},
  { id:'acc', name:'Contact / User Access Change', board:'sa', caseType:'Contact / User Access Change', due:{bd:1},
    sections:[
      { id:'am1', role:'am', n:'Update access', steps:[
        logStep({ fields:['eff'], req:['desc'], ask:[{k:'acc',t:'What kind of change?',o:['Adding / upgrading','Removing','Other']}] }),
        { id:'callback', n:'Verify the requester by callback', cond:c=>c.a.acc!=='Removing', condText:'If adding or upgrading' },
        { id:'isolved', n:'Update iSolved' },
        { id:'remove', n:'Remove old access the same day', cond:c=>c.a.acc==='Removing', condText:'If removing' },
        { id:'other', n:'Update other systems', optional:true },
        { id:'confirm', n:'Confirm with the client' }, closeStep ]}
    ]},
  { id:'deliv', name:'Delivery Change', board:'sa', caseType:'Delivery Change', due:{bd:3},
    sections:[
      { id:'am1', role:'am', n:'Update delivery', steps:[
        logStep({ fields:['eff'], req:['desc'] }),
        { id:'verify', n:'Verify the requester', optional:true, det:'Needed when the checks/W-2 ship-to address changes.' },
        { id:'isolved', n:'Update iSolved' },
        { id:'bill', n:'Update billing', optional:true, det:'Only if fees change.' },
        { id:'confirm', n:'Confirm with the client' }, closeStep ]}
    ]},
  { id:'dd', name:'Employee Direct Deposit Change', board:'sa', caseType:'Employee Direct Deposit Change', due:{bd:1},
    sections:[
      { id:'am1', role:'am', n:'Update', steps:[
        logStep({ det:'Must come from the client admin, not the employee.', fields:['eff'], req:['desc'] }),
        { id:'callback', n:'Verify by callback', sign:'I verified this change by calling the admin on file.' },
        { id:'isolved', n:'Update iSolved' },{ id:'confirm', n:'Confirm with the admin on file' }, closeStep ]}
    ]},
  { id:'pg', name:'Pay Group Change', board:'sa', caseType:'Pay Group Change', due:{field:'eff',else:5},
    sections:[
      { id:'am1', role:'am', n:'Set up', steps:[
        logStep({ fields:['eff'], req:['desc','eff'] }),
        { id:'cal', n:'Build the payroll calendar' },{ id:'amounts', n:'Review per-pay amounts' },
        { id:'state', n:'Open a New State Tax Set Up', optional:true, det:'Only if there’s a new state.' },
        { id:'billing', n:'Open an Ongoing Billing Change', optional:true, det:'Only if pricing changes.' },
        { id:'confirm', n:'Confirm the first check date' }, closeStep ]}
    ]},
  { id:'fraud', name:'Fraud / Security Concern', board:'sa', caseType:'Fraud / Security Concern', due:{bd:0},
    sections:[
      { id:'am1', role:'am', n:'Respond', steps:[
        logStep({ fields:['caused'], req:['desc'] }),
        { id:'stop', n:'Stop the change and verify via a known contact' },
        { id:'lock', n:'Lock down access', optional:true, det:'Only if a login is compromised.' },
        { id:'notify', n:'Notify the client' },
        { id:'outcome', n:'Record the outcome', det:'Write it in Resolution.' }, closeStep ]}
    ]}
];
PC.type = id => PC.TYPES.find(t=>t.id===id)||null;
PC.typesForBoard = key => PC.TYPES.filter(t=>t.board===key);
PC.typeForItem = (boardKey, caseTypeLabel) => boardKey==='sa' ? (PC.TYPES.find(t=>t.board==='sa'&&t.caseType===caseTypeLabel)||null) : (PC.TYPES.find(t=>t.board===boardKey)||null);

/* ================= DATES ================= */
const pad=n=>String(n).padStart(2,'0');
PC.ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
PC.today = () => PC.ymd(new Date());
PC.addBizDays = (iso,n) => { const d=new Date((iso||PC.today())+'T12:00:00'); let left=n; while(left>0){ d.setDate(d.getDate()+1); const w=d.getDay(); if(w&&w<6) left--; } return PC.ymd(d); };
/* same math as the ACH board formula: WORKDAYS(created, check date) - 1 */
PC.bizDaysPast = (checkIso, createdIso) => { if(!checkIso) return null; const a=new Date(checkIso+'T12:00:00'), b=new Date((createdIso||PC.today())+'T12:00:00');
  const lo=a<b?a:b, hi=a<b?b:a; let n=0; const d=new Date(lo); while(d<=hi){ const w=d.getDay(); if(w&&w<6) n++; d.setDate(d.getDate()+1); } return Math.max(0,n-1); };
PC.dueFor = (type, v, createdIso, a) => { const r=type.due||{}; if(r.ifField && v[r.ifField.k]===r.ifField.v) return PC.addBizDays(createdIso||PC.today(), r.ifField.bd); if(r.field && r.field!=='due' && v[r.field]) return v[r.field];
  if(r.field==='due') return v.due||''; const n = r.field ? r.else : r.bd; return n==null?'':PC.addBizDays(createdIso||PC.today(), n); };
PC.dueText = type => { const r=type.due||{}, f={check:'Check Date',eff:'Effective Date',due:'the answer deadline'};
  if(r.field==='due') return 'Due Date = the answer deadline';
  if(r.ask) return `Due Date = today if Same Day ACH, else ${f[r.field]}, else +${r.else} business day${r.else===1?'':'s'}`;
  if(r.field) return `Due Date = ${f[r.field]||r.field}${r.else!=null?`, else +${r.else} business day${r.else===1?'':'s'}`:''}`;
  return r.bd===0?'Due Date = today':`Due Date = +${r.bd} business day${r.bd===1?'':'s'}`; };

/* ================= STATE ================= */
PC.now36 = () => Math.floor(Date.now()/60000).toString(36);
PC.at = s => s ? new Date(parseInt(s,36)*60000) : null;
PC.newState = typeId => ({ v:1, t:typeId, s:{}, n:{}, a:{}, f:{}, o:{} });
PC.parseState = text => { try{ const j=JSON.parse(String(text||'').trim()); if(j&&j.v===1&&j.t){ ['s','n','a','f','o'].forEach(k=>j[k]=j[k]||{}); return j; } }catch(e){} return null; };
PC.serialize = st => { const o={v:1,t:st.t,s:st.s}; if(st.w) o.w=String(st.w); ['n','a','f','o'].forEach(k=>{ if(st[k]&&Object.keys(st[k]).length) o[k]=st[k]; });
  let s=JSON.stringify(o); if(s.length>1990 && o.f){ delete o.f; s=JSON.stringify(o); } return s; };
const sKey = (sec,step) => sec.id+'.'+step.id;
PC.sKey = sKey;
const val = (fn,c) => typeof fn==='function' ? fn(c) : fn;
PC.val = val;
/* evaluate: which sections/steps apply, what's done, whose turn, progress */
PC.evaluate = (type, st, c) => {
  c = Object.assign({ v:{}, a:(st&&st.a)||{}, bd:null }, c||{}); c.a = (st&&st.a)||c.a||{};
  const out={ sections:[], active:-1, total:0, resolved:0, complete:false };
  type.sections.forEach((sec,si)=>{
    const secApplies = !sec.cond || !!sec.cond(c);
    const steps = sec.steps.map(step=>{ const k=sKey(sec,step); const applies = secApplies && (!step.cond || !!step.cond(c));
      const done = st && st.s[k], na = st && st.n[k];
      return { step, key:k, applies, done:done||null, na:na||null, resolved:!!(done||na) }; });
    const live = steps.filter(x=>x.applies);
    const done = !secApplies || live.every(x=>x.resolved);
    out.total += live.length; out.resolved += live.filter(x=>x.resolved).length;
    out.sections.push({ sec, index:si, applies:secApplies && live.length>0, done, steps });
  });
  out.active = out.sections.findIndex(s=>s.applies && !s.done);
  out.complete = out.active<0;
  out.progress = out.total ? Math.round(out.resolved/out.total*100) : 0;
  out.activeRole = out.active>=0 ? out.sections[out.active].sec.role : null;
  out.c = c;
  return out;
};
PC.nextStep = ev => { if(ev.active<0) return null; const s=ev.sections[ev.active]; const x=s.steps.find(y=>y.applies&&!y.resolved); return x?{section:s,item:x}:null; };
PC.fieldFilled = (v,k) => { const x=v[k]; return x!=null && String(x).trim()!=='' ; };
PC.askVisible = (ask,c) => !ask.showIf || ask.showIf(c);
/* what still blocks a step from being checked (empty array = ok) */
PC.stepMissing = (step, c, labels) => { const m=[]; (step.req||[]).forEach(k=>{ if(!PC.fieldFilled(c.v,k)) m.push((labels&&labels[k])||k); });
  (step.ask||[]).forEach(q=>{ if(!PC.askVisible(q,c)) return; const a=c.a[q.k]; if(!a) m.push(q.t.replace(/\?$/,'')); }); return m; };
PC.stepBlock = (step, c, ev) => { const b=step.block&&step.block(c); if(b) return b;
  for(const q of (step.ask||[])){ if(q.must && PC.askVisible(q,c) && c.a[q.k] && c.a[q.k]!==q.must) return q.mustMsg||`${q.t} must be ${q.must}.`; }
  if(step.after && ev){ for(const s of ev.sections){ const x=s.steps.find(y=>y.step.id===step.after); if(x && x.applies && !x.resolved) return `Finish “${x.step.n}” first.`; } }
  return null; };
/* people for a role: [{id,kind}] */
PC.rolePeople = (role, ctx) => { const R=PC.ROLES[role]||{};
  if(R.person) return [{id:R.person,kind:'person'}];
  if(R.team) return [{id:R.team,kind:'team'}];
  if(role==='am'||role==='own'){ const w=ctx.caseOwner||(ctx.ownerIds&&ctx.ownerIds[0])||ctx.creatorId; return w?[{id:Number(w),kind:'person'}]:[]; }
  if(role==='any') return ctx.creatorId?[{id:Number(ctx.creatorId),kind:'person'}]:[];
  if(role==='save'){ const a=(ctx.answers||{}).saver; return [{id:a==='Mark Cohen'?PC.PEOPLE.mark:PC.PEOPLE.dan,kind:'person'}]; }
  return []; };
PC.statusForRole = role => role==null ? 'Done' : (PC.AM_SIDE.includes(role) ? 'In Progress' : 'Waiting on Internal');

/* ================= COLUMN VALUES ================= */
PC.parseSettings = col => { let s={}; try{ s=JSON.parse(col.settings_str||'{}')||{}; }catch(e){}
  const out={labels:[],colors:{}};
  if(col.type==='status' && s.labels && !Array.isArray(s.labels)){
    const ids=Object.keys(s.labels).filter(k=>s.labels[k]); const pos=s.labels_positions_v2||{};
    ids.sort((a,b)=>(pos[a]??99)-(pos[b]??99)).forEach(k=>{ out.labels.push(s.labels[k]); const cc=s.labels_colors&&s.labels_colors[k]; out.colors[s.labels[k]]=cc?cc.color:'#c4c4c4'; });
  } else if(Array.isArray(s.labels)){ const de=new Set((s.deactivated_labels||[]).map(String)); s.labels.forEach(l=>{ const n=l.name||l.label; if(n&&!de.has(String(l.id))) out.labels.push(n); }); }
  out.money = !!(s.unit && s.unit.symbol==='$'); out.pct = !!(s.unit && s.unit.symbol==='%');
  return out; };
/* value for change_multiple_column_values; '' clears */
PC.toValue = (col, v) => { const t=col.type, empty = v==null || String(v).trim()==='' || (Array.isArray(v)&&!v.length);
  if(empty) return null;
  if(t==='checkbox') return v==='Yes'||v===true?{checked:'true'}:null;
  if(t==='status') return {label:String(v)};
  if(t==='dropdown') return {labels:[String(v)]};
  if(t==='date') return typeof v==='object'?v:{date:String(v)};
  if(t==='people') return {personsAndTeams:[].concat(v).map(x=>typeof x==='object'?x:{id:Number(x),kind:'person'})};
  if(t==='long_text') return {text:String(v)};
  if(t==='board_relation') return {item_ids:[].concat(v).map(Number)};
  if(t==='numbers') return String(v).replace(/[$,%\s]/g,'');
  return String(v); };
PC.fmtDate = iso => { if(!iso) return ''; const [y,m,d]=String(iso).slice(0,10).split('-'); return y&&m&&d?`${m}/${d}/${y}`:iso; };
PC.fmtMoney = v => { const n=Number(String(v).replace(/[^0-9.\-]/g,'')); return v===''||v==null||!isFinite(n)?'':'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); };
PC.esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= SMALL DOM KIT (shared by the apps) ================= */
function h(tag, attrs, ...kids){ const el=document.createElement(tag);
  if(attrs) for(const k in attrs){ const v=attrs[k]; if(v==null||v===false) continue;
    if(k==='class') el.className=v; else if(k==='html') el.innerHTML=v; else if(k==='style') el.style.cssText=v;
    else if(k.startsWith('on')) el.addEventListener(k.slice(2),v); else if(k==='value') el.value=v; else el.setAttribute(k, v===true?'':v); }
  for(const k of kids.flat(Infinity)){ if(k==null||k===false) continue; el.appendChild(typeof k==='object'?k:document.createTextNode(k)); }
  return el; }
PC.h = h;
function closePop(){ const p=document.querySelector('.pc-pop'); if(p){ p.remove(); document.removeEventListener('mousedown',popOutside,true); } }
function popOutside(e){ const p=document.querySelector('.pc-pop'); if(p&&!p.contains(e.target)) closePop(); }
PC.closePop = closePop;
PC.openPop = (anchor, content) => { closePop(); const r=anchor.getBoundingClientRect(); const p=h('div',{class:'pc-pop'}); p.append(...[].concat(content)); document.body.append(p);
  p.style.minWidth=Math.max(r.width,230)+'px'; let left=Math.min(r.left, window.innerWidth-p.offsetWidth-8), top=r.bottom+4;
  if(top+p.offsetHeight>window.innerHeight-8) top=Math.max(8,r.top-p.offsetHeight-4); p.style.left=Math.max(8,left)+'px'; p.style.top=top+'px';
  setTimeout(()=>document.addEventListener('mousedown',popOutside,true),0); return p; };
/* month calendar (native date pickers don't open inside monday's iframe) */
PC.calendar = (cur,onPick) => { const iso=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`; const t=new Date(), today=iso(t.getFullYear(),t.getMonth(),t.getDate());
  let [y,m]=cur?[Number(cur.slice(0,4)),Number(cur.slice(5,7))-1]:[t.getFullYear(),t.getMonth()]; const el=h('div',{class:'pc-cal'});
  const typed=h('input',{class:'pc-cal-type',placeholder:'MM/DD/YYYY',value:cur?PC.fmtDate(cur):''});
  typed.addEventListener('keydown',e=>{ if(e.key==='Enter'){ const mt=typed.value.trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/); if(mt){ let yy=Number(mt[3]); if(yy<100) yy+=2000; onPick(iso(yy,Number(mt[1])-1,Number(mt[2]))); } } });
  const draw=()=>{ el.innerHTML=''; const first=new Date(y,m,1).getDay(), days=new Date(y,m+1,0).getDate();
    const grid=h('div',{class:'pc-cal-grid'},['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>h('span',{class:'pc-cal-dow'},d)));
    for(let i=0;i<first;i++) grid.append(h('span')); for(let d=1;d<=days;d++){ const v=iso(y,m,d); grid.append(h('button',{type:'button',class:'pc-cal-day'+(v===cur?' sel':'')+(v===today?' today':''),onclick:()=>onPick(v)},d)); }
    el.append(typed, h('div',{class:'pc-cal-head'},h('button',{type:'button',onclick:()=>{ m--; if(m<0){m=11;y--;} draw(); }},'‹'),h('span',null,new Date(y,m,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})),h('button',{type:'button',onclick:()=>{ m++; if(m>11){m=0;y++;} draw(); }},'›')),
      grid, h('div',{class:'pc-cal-foot'},h('a',{onclick:()=>onPick(today)},'Today'),cur?h('a',{style:'color:#e2445c',onclick:()=>onPick('')},'Clear'):null)); };
  draw(); setTimeout(()=>typed.focus(),0); return el; };
/* an input for one column. col = {type, labels, money}; onSave(value) returns a promise */
PC.fieldInput = (col, value, onSave, opts) => { opts=opts||{}; const t=col.type; let el;
  if(t==='checkbox'){ el=h('label',{class:'pc-check'},h('input',{type:'checkbox'}),h('span',null,'Yes')); const cb=el.firstChild; cb.checked=value==='Yes'; cb.onchange=()=>onSave(cb.checked?'Yes':''); if(opts.disabled) cb.disabled=true; return el; }
  if(t==='status'||t==='dropdown'||opts.options){ const list=opts.options||col.labels||[];
    el=h('select',{class:'pc-in'},h('option',{value:''},'—'),list.map(l=>h('option',{value:l,selected:String(l)===String(value||'')},l)));
    if(value && !list.includes(value)) el.append(h('option',{value,selected:true},value));
    el.onchange=()=>onSave(el.value); }
  else if(t==='date'){ const lab=h('span',null,value?PC.fmtDate(value):'MM/DD/YYYY'); el=h('button',{type:'button',class:'pc-in pc-date'+(value?'':' empty')},lab,h('span',{class:'pc-cal-ico'},'📅'));
    el.onclick=()=>PC.openPop(el,PC.calendar(value||'',v=>{ closePop(); value=v; lab.textContent=v?PC.fmtDate(v):'MM/DD/YYYY'; el.classList.toggle('empty',!v); onSave(v); })); }
  else if(t==='people'){ const users=opts.users||[]; const cur=String(value||'');
    el=h('select',{class:'pc-in'},h('option',{value:''},'—'),users.map(u=>h('option',{value:String(u.id),selected:String(u.id)===cur},u.name))); el.onchange=()=>onSave(el.value); }
  else if(t==='long_text'){ el=h('textarea',{class:'pc-in',rows:3}); el.value=value||''; let last=el.value;
    const save=()=>{ if(el.value!==last){ last=el.value; onSave(el.value); } }; let tm; el.addEventListener('input',()=>{ clearTimeout(tm); tm=setTimeout(save,800); }); el.addEventListener('blur',save); }
  else { const money=col.money, num=t==='numbers'; const show=v=>money&&v!==''&&v!=null?PC.fmtMoney(v):(v==null?'':String(v));
    el=h('input',{class:'pc-in',inputmode:num?'decimal':null,placeholder:money?'$0.00':''}); el.value=show(value); let last=String(value==null?'':value);
    const save=()=>{ let v=el.value.trim(); if(num) v=v.replace(/[$,%\s]/g,''); if(num && v!=='' && !isFinite(Number(v))){ el.value=show(last); return; } if(v!==last){ last=v; onSave(v); } el.value=show(v); };
    el.addEventListener('change',save); el.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); el.blur(); } }); el.addEventListener('focus',()=>{ if(money) el.value=last; }); el.addEventListener('blur',()=>{ if(el.value.trim()!==show(last)) save(); else el.value=show(last); }); }
  if(opts.disabled){ el.disabled=true; }
  return el; };

PC.CSS = `
.pc-pop{position:fixed;z-index:80;background:var(--card,#fff);border:1px solid var(--line,#e6e9ef);border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.18);padding:8px;max-height:340px;overflow:auto}
.pc-cal{width:240px}.pc-cal-type{width:100%;margin-bottom:6px}
.pc-cal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-weight:600;font-size:14px}
.pc-cal-head button{border:0;background:none;font-size:18px;cursor:pointer;color:inherit;padding:0 8px}
.pc-cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.pc-cal-dow{font-size:11px;color:var(--muted,#676879);text-align:center}
.pc-cal-day{border:0;background:none;border-radius:4px;padding:5px 0;font-size:13px;cursor:pointer;color:inherit}
.pc-cal-day:hover{background:var(--hover,#f0f3ff)}.pc-cal-day.sel{background:var(--primary,#0073ea);color:#fff}.pc-cal-day.today{font-weight:700;outline:1px solid var(--primary,#0073ea)}
.pc-cal-foot{display:flex;justify-content:space-between;margin-top:6px;font-size:13px}.pc-cal-foot a{cursor:pointer;color:var(--primary,#0073ea)}
.pc-in{box-sizing:border-box;width:100%;font:inherit;color:var(--text,#323338);background:var(--card,#fff);border:1px solid var(--line2,#d0d4e4);border-radius:4px;padding:6px 9px;min-height:34px}
.pc-in:focus{outline:2px solid var(--primary,#0073ea);outline-offset:-1px;border-color:transparent}
.pc-in:disabled{opacity:.6}
button.pc-date{text-align:left;cursor:pointer;display:flex;align-items:center;gap:8px}.pc-cal-ico{margin-left:auto;font-size:14px;opacity:.85}
.pc-check{display:inline-flex;align-items:center;gap:8px;min-height:34px;cursor:pointer;font-size:15px}.pc-check input{width:18px;height:18px;margin:0}button.pc-date.empty{color:var(--muted,#676879)}
textarea.pc-in{resize:vertical;line-height:1.45}
`;
PC.injectCSS = () => { if(document.getElementById('pc-css')) return; const s=document.createElement('style'); s.id='pc-css'; s.textContent=PC.CSS+NC_CSS; document.head.appendChild(s); };

/* ================= DATA HELPERS ================= */
PC.loadBoardCols = async (api, boardIds) => { const d=await api(`query($b:[ID!]){ boards(ids:$b){ id name groups{ id title } columns{ id title type settings_str } } }`,{b:boardIds.map(String)});
  const out={}; for(const b of d.boards||[]){ const cols={}; for(const c of b.columns) cols[c.id]=Object.assign({},c,PC.parseSettings(c)); out[b.id]={name:b.name,groups:b.groups,cols}; } return out; };
let clientsCache=null;
PC.loadClients = async (api) => { if(clientsCache) return clientsCache; const C=PC.CLIENT_COLS; const all=[]; let cursor=null;
  const fields=`id name column_values(ids:["${C.legal}","${C.platform}","${C.am}","${C.contacts}","${C.status}"]){ id text value ... on BoardRelationValue{ linked_item_ids } }`;
  for(let i=0;i<10;i++){ const d=cursor ? await api(`query($c:String!){ next_items_page(limit:500,cursor:$c){ cursor items{ ${fields} } } }`,{c:cursor})
      : await api(`query($b:[ID!]){ boards(ids:$b){ items_page(limit:500){ cursor items{ ${fields} } } } }`,{b:[String(PC.CLIENTS_BOARD)]});
    const pg = cursor ? d.next_items_page : d.boards[0].items_page; all.push(...pg.items); cursor=pg.cursor; if(!cursor) break; }
  clientsCache = all.map(PC.clientFromItem).sort((a,b)=>a.code.localeCompare(b.code)); return clientsCache; };
PC.clientFromItem = it => { const C=PC.CLIENT_COLS, cv={}; (it.column_values||[]).forEach(x=>cv[x.id]=x); let am=[]; try{ am=(JSON.parse(cv[C.am]&&cv[C.am].value||'{}').personsAndTeams||[]).filter(p=>p.kind==='person').map(p=>String(p.id)); }catch(e){}
  return { id:String(it.id), code:it.name, legal:(cv[C.legal]||{}).text||'', platform:(cv[C.platform]||{}).text||'', amIds:am, amText:(cv[C.am]||{}).text||'', status:(cv[C.status]||{}).text||'', contactIds:((cv[C.contacts]||{}).linked_item_ids||[]).map(String) }; };
PC.loadClient = async (api, id) => { const C=PC.CLIENT_COLS; const d=await api(`query($i:[ID!]){ items(ids:$i){ id name column_values(ids:["${C.legal}","${C.platform}","${C.am}","${C.contacts}","${C.status}"]){ id text value ... on BoardRelationValue{ linked_item_ids } } } }`,{i:[String(id)]});
  return d.items&&d.items[0] ? PC.clientFromItem(d.items[0]) : null; };
PC.loadContacts = async (api, ids) => { if(!ids||!ids.length) return []; const K=PC.CONTACT_COLS;
  const d=await api(`query($i:[ID!]){ items(ids:$i){ id name column_values(ids:["${K.email}","${K.phone}","${K.title}"]){ id text } } }`,{i:ids.map(String)});
  return (d.items||[]).map(it=>{ const cv={}; it.column_values.forEach(x=>cv[x.id]=x.text||''); return {id:String(it.id),name:it.name,email:cv[K.email]||'',phone:cv[K.phone]||'',title:cv[K.title]||''}; }); };
PC.notify = async (api, userIds, itemId, text) => { for(const u of userIds){ try{ await api(`mutation($u:ID!,$t:ID!,$x:String!){ create_notification(user_id:$u,target_id:$t,text:$x,target_type:Project){ text } }`,{u:String(u),t:String(itemId),x:text}); }catch(e){ console.warn('notify',u,e); } } };
/* open cases of a type for a client (duplicate check) */
PC.findOpenCases = async (api, type, client) => { const B=PC.BOARDS[type.board]; try{
    const d=await api(`query($b:ID!,$c:String!,$v:[String]!){ items_page_by_column_values(board_id:$b,limit:50,columns:[{column_id:$c,column_values:$v}]){ items{ id name column_values(ids:["${B.cols.status}"${B.cols.caseType?`,"${B.cols.caseType}"`:''}]){ id text } } } }`,{b:String(B.id),c:B.cols.code,v:[client.code]});
    return (d.items_page_by_column_values.items||[]).filter(it=>{ const cv={}; it.column_values.forEach(x=>cv[x.id]=x.text||''); if(/^(done|canceled|closed)$/i.test(cv[B.cols.status]||'')) return false; return !B.cols.caseType || cv[B.cols.caseType]===type.caseType; });
  }catch(e){ console.warn('dup check',e); return []; } };

/* ================= NEW CASE FORM =================
   PC.mountNewCase(container, { api, monday, me:{id,name}, users, client?(locked, from Client Profile), onCreated(id,boardKey), onCancel?() }) */
const NC_CSS = `
.nc{--nc-gap:14px}
.nc-grid{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:var(--nc-gap);align-items:start}
@media(max-width:980px){.nc-grid{grid-template-columns:1fr}}
.nc-card{background:var(--card,#fff);border:1px solid var(--line,#e6e9ef);border-radius:8px;box-shadow:var(--shadow,0 1px 3px rgba(0,0,0,.08));padding:14px 16px;margin-bottom:var(--nc-gap)}
.nc-card h2{font-size:17px;margin:0 0 10px;display:flex;align-items:center;gap:8px}
.nc-num{width:22px;height:22px;border-radius:50%;background:var(--primary,#0073ea);color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.nc-num.done{background:var(--ok,#00c875)}
.nc-card.dim{opacity:.5;pointer-events:none}
.nc-search{position:relative}
.nc-results{position:absolute;left:0;right:0;top:100%;background:var(--card,#fff);border:1px solid var(--line2,#d0d4e4);border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.12);z-index:30;max-height:260px;overflow:auto}
.nc-results div{padding:8px 10px;cursor:pointer;display:flex;gap:10px}.nc-results div:hover,.nc-results div.hl{background:var(--chip,#e5f4ff)}
.nc-code{font-weight:600;min-width:64px}
.nc-pick{display:flex;flex-wrap:wrap;gap:4px 20px;align-items:center;padding:10px 12px;background:var(--chip,#e5f4ff);border-radius:6px}
.nc-pick .nm{font-weight:600;font-size:16px;flex:1 1 100%;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.nc-pick small{color:var(--muted,#676879);font-size:13.5px}
.nc-link{color:var(--primary,#0073ea);cursor:pointer;font-size:14px;margin-left:auto;font-weight:500}
.nc-lock{font-size:12.5px;color:var(--muted,#676879);font-weight:400}
.nc-glabel{font-size:13.5px;color:var(--muted,#676879);margin:8px 0 5px}
.nc-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.nc-tile{border:1px solid var(--line2,#d0d4e4);border-radius:6px;padding:9px 11px;cursor:pointer;background:var(--card,#fff);font-size:14.5px;line-height:1.3;text-align:left;color:inherit;font-family:inherit}
.nc-tile:hover{border-color:var(--primary,#0073ea)}
.nc-tile small{display:block;font-size:12.5px;color:var(--muted,#676879)}
.nc-fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px 14px}
.nc-f label{display:block;font-size:13.5px;color:var(--muted,#676879);margin-bottom:4px}.nc-f.wide{grid-column:1/-1}
.nc-req{color:#e2445c}
.nc-q{display:flex;gap:6px;flex-wrap:wrap}.nc-q button{font:inherit;font-size:14px;border:1px solid var(--line2,#d0d4e4);background:var(--card,#fff);color:inherit;border-radius:16px;padding:5px 12px;cursor:pointer}
.nc-q button.on{background:var(--primary,#0073ea);color:#fff;border-color:var(--primary,#0073ea)}
.nc-sep{border:0;border-top:1px solid var(--line,#e6e9ef);margin:14px 0}
.nc-contacts{display:flex;flex-wrap:wrap;gap:6px}.nc-contacts label{display:flex;gap:6px;align-items:center;border:1px solid var(--line2,#d0d4e4);border-radius:16px;padding:4px 10px;font-size:14px;cursor:pointer;margin:0;color:inherit}
.nc-contacts input{width:auto;margin:0}
.nc-flag{display:inline-block;font-size:13.5px;padding:3px 10px;border-radius:4px;background:#e6f7ef;color:#00854d;font-weight:500}
.nc-flag.warn{background:#fff0d9;color:#8a5300}.nc-flag.bad{background:#ffe5e9;color:#a3001b}
.nc-side{position:sticky;top:12px}@media(max-width:980px){.nc-side{position:static}}
.nc-flow{list-style:none;margin:0;padding:0}
.nc-flow li{display:flex;gap:10px;padding:7px 0;border-bottom:1px dashed var(--line,#e6e9ef);font-size:14px;align-items:flex-start}.nc-flow li:last-child{border:0}
.nc-dot{width:20px;height:20px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:#fff;margin-top:1px}
.nc-who{color:var(--muted,#676879);font-size:13px}
.nc-skip{opacity:.45;text-decoration:line-through}
.nc-cond{font-size:12px;background:#fff0d9;color:#8a5300;border-radius:8px;padding:1px 7px;margin-left:4px;white-space:nowrap}
.nc-foot{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.nc-missing{font-size:13.5px;color:#e2445c;margin-right:auto}
.nc-btn{font:inherit;border:1px solid var(--line2,#d0d4e4);background:var(--card,#fff);color:inherit;border-radius:4px;padding:8px 14px;cursor:pointer}
.nc-btn.primary{background:var(--primary,#0073ea);border-color:var(--primary,#0073ea);color:#fff;font-weight:500}
.nc-btn:disabled{opacity:.45;cursor:default}
.nc-empty{color:var(--muted,#676879);font-size:14px}
.nc-dup{background:#fff0d9;color:#6b4100;border-radius:6px;padding:8px 10px;font-size:14px;margin-top:10px}
.nc-dup a{color:var(--primary,#0073ea);cursor:pointer}
.nc-next{font-size:14px;margin-top:10px;padding:8px 10px;background:var(--chip,#e5f4ff);border-radius:6px}
.nc-ok{text-align:center;padding:24px 10px}
.nc-drop{border:1.5px dashed var(--line2,#d0d4e4);border-radius:6px;padding:12px;text-align:center;color:var(--muted,#676879);font-size:14px;cursor:pointer}.nc-drop:hover,.nc-drop.over{border-color:var(--primary,#0073ea);color:var(--primary,#0073ea);background:var(--hover,#f0f3ff)}
.nc-file{display:flex;gap:8px;align-items:center;padding:4px 0;font-size:14.5px}.nc-x{margin-left:auto;cursor:pointer;color:var(--muted,#676879)}.nc-ok .big{font-size:42px}
`;
PC.mountNewCase = (root, o) => {
  PC.injectCSS();
  const api=o.api; const me=o.me||{}; const users=o.users||[];
  const S={ files:[], client:o.client||null, locked:!!o.client, type:null, v:{}, a:{}, contacts:[], ct:[], desc:'', name:null, owner:String(me.id||''), q:'', tq:'', pick:true,
    cols:null, dup:[], busy:false, done:null, hl:0 };
  let clients=null, boardInfo={};
  const T=()=>S.type; const B=()=>S.type?PC.BOARDS[S.type.board]:null;
  const colOf=k=>{ const b=B(); if(!b) return null; const id=PC.colId(b,k); return id&&boardInfo[b.id]?boardInfo[b.id].cols[id]:null; };
  const labelOf=k=>{ if(k==='desc') return 'Description / Notes'; if(k==='due') return (S.type&&S.type.dueLabel)||'Due Date'; if(k==='priority') return 'Priority'; const c=colOf(k); return c?c.title:k; };
  const ctx=()=>({ v:Object.assign({}, S.v, {desc:S.desc}), a:S.a, bd: S.type&&S.type.id==='ach'&&S.v.check ? PC.bizDaysPast(S.v.check,PC.today()) : null });
  const firstStep=()=>S.type.sections[0].steps[0];
  async function ensureBoard(){ const b=B(); if(boardInfo[b.id]) return; const m=await PC.loadBoardCols(api,[b.id]); Object.assign(boardInfo,m); }
  async function pickClient(c){ S.client=c; S.q=''; S.contacts=[]; S.ct=[]; render(); try{ S.contacts=await PC.loadContacts(api,c.contactIds); }catch(e){ S.contacts=[]; } dupCheck(); render(); }
  async function pickType(t){ S.type=t; S.pick=false; S.tq=''; S.v={}; S.a={}; S.name=null; S.dup=[]; render(); try{ await ensureBoard(); }catch(e){ S.err='Could not load the board: '+e.message; } render(); dupCheck(); }
  async function dupCheck(){ if(!S.client||!S.type) return; const t=S.type; const r=await PC.findOpenCases(api,t,S.client); if(S.type===t){ S.dup=r; render(); } }
  function missing(){ if(!S.client||!S.type) return ['client and case type']; const c=ctx(); const st=firstStep(); const m=[];
    (st.req||[]).forEach(k=>{ if(k==='files') return; if(k==='desc'){ if(!S.desc.trim()) m.push('Description'); } else if(k==='due'){ if(!S.v.due) m.push(labelOf('due')); } else if(!PC.fieldFilled(S.v,k)) m.push(labelOf(k)); });
    (st.ask||[]).forEach(q=>{ if(PC.askVisible(q,c)&&!S.a[q.k]) m.push(q.t.replace(/\?$/,'')); });
    if((st.req||[]).includes('files') && !S.files.length) m.push('Files');
    if(!S.owner) m.push('Owner'); return m; }
  function blockMsg(){ return S.type ? PC.stepBlock(firstStep(), ctx(), null) : null; }
  function caseName(){ if(S.name!=null) return S.name; const t=S.type, extra=(t.nameFrom||[]).map(k=>S.v[k]).filter(Boolean)[0]; return `${S.client.code} — ${t.name}${extra?' · '+extra:''}`; }
  function render(){ if(S.done) return renderDone(); root.innerHTML=''; const t=T();
    const top=h('div',{class:'nc'}); const grid=h('div',{class:'nc-grid'}); const left=h('div'); const side=h('div',{class:'nc-side'});
    left.append(clientCard(), typeCard(), detailsCard()); side.append(flowCard()); if(o.sideExtra) side.append(o.sideExtra);
    grid.append(left,side); top.append(grid); root.append(top); }
  function clientCard(){ const c=S.client; const card=h('div',{class:'nc-card'},h('h2',null,h('span',{class:'nc-num'+(c?' done':'')},'1'),'Client'));
    if(c && !c.code){ card.append(h('div',{class:'nc-empty'},'Loading client…')); return card; }
    if(c){ card.append(h('div',{class:'nc-pick'},h('div',{class:'nm'},`${c.code} · ${c.legal||''}`, S.locked?null:h('span',{class:'nc-link',onclick:()=>{ S.client=null; S.dup=[]; render(); setTimeout(()=>{ const i=root.querySelector('.nc-search input'); i&&i.focus(); },0); }},'Change')),
      c.platform?h('small',null,'Platform: '+c.platform):null, h('small',null,'Account Manager: '+(c.amText||'—')), h('small',null,`${c.contactIds.length} contact${c.contactIds.length===1?'':'s'}`))); return card; }
    const inp=h('input',{class:'pc-in',placeholder:'Search by Company ID or name…',autocomplete:'off'}); inp.value=S.q;
    const res=h('div',{class:'nc-results',style:'display:none'}); const wrap=h('div',{class:'nc-search'},inp,res);
    const list=()=>{ const q=S.q.trim().toLowerCase(); if(!q){ res.style.display='none'; return []; } const r=(clients||[]).filter(x=>(x.code+' '+x.legal).toLowerCase().includes(q)).slice(0,30);
      res.innerHTML=''; res.style.display=''; if(!clients){ res.append(h('div',null,'Loading clients…')); return []; }
      if(!r.length) res.append(h('div',null,'No match')); r.forEach((x,i)=>res.append(h('div',{class:i===S.hl?'hl':'',onmousedown:e=>{ e.preventDefault(); pickClient(x); }},h('span',{class:'nc-code'},x.code),x.legal||''))); return r; };
    inp.addEventListener('input',()=>{ S.q=inp.value; S.hl=0; list(); });
    inp.addEventListener('keydown',e=>{ const r=list(); if(e.key==='ArrowDown'){ S.hl=Math.min(S.hl+1,r.length-1); list(); e.preventDefault(); } else if(e.key==='ArrowUp'){ S.hl=Math.max(0,S.hl-1); list(); e.preventDefault(); } else if(e.key==='Enter'&&r[S.hl]){ pickClient(r[S.hl]); } });
    inp.addEventListener('blur',()=>setTimeout(()=>{ res.style.display='none'; },150));
    if(!clients) PC.loadClients(api).then(x=>{ clients=x; if(S.q) list(); }).catch(e=>{ res.style.display=''; res.innerHTML=''; res.append(h('div',null,'Could not load clients: '+e.message)); });
    card.append(wrap); return card; }
  function typeCard(){ const t=T(); const card=h('div',{class:'nc-card'+(S.client&&S.client.code?'':' dim')},h('h2',null,h('span',{class:'nc-num'+(t?' done':'')},'2'),'Case type'));
    if(t && !S.pick){ card.append(h('div',{class:'nc-pick'},h('div',{class:'nm'},t.name,h('span',{class:'nc-link',onclick:()=>{ S.pick=true; render(); }},'Change')))); return card; }
    const f=h('input',{class:'pc-in',placeholder:'Filter case types…',style:'margin-bottom:6px'}); f.value=S.tq; const box=h('div');
    const draw=()=>{ box.innerHTML=''; const q=S.tq.toLowerCase(); const groups=[['Case boards',PC.TYPES.filter(x=>x.board!=='sa')],['Service Activity',PC.TYPES.filter(x=>x.board==='sa')]];
      groups.forEach(([g,list])=>{ const l=list.filter(x=>!q||x.name.toLowerCase().includes(q)); if(!l.length) return; box.append(h('div',{class:'nc-glabel'},g),h('div',{class:'nc-tiles'},l.map(x=>h('button',{type:'button',class:'nc-tile',onclick:()=>pickType(x)},x.name,h('small',null,PC.BOARDS[x.board].name))))); }); };
    f.addEventListener('input',()=>{ S.tq=f.value; draw(); }); draw(); card.append(f,box); return card; }
  function fieldBox(k,req){ const c=colOf(k); const lbl=h('label',null,labelOf(k),req?h('span',{class:'nc-req'},' *'):null);
    let el; if(k==='due'){ el=PC.fieldInput({type:'date'},S.v.due||'',v=>{ S.v.due=v; render(); }); }
    else if(k==='priority'){ el=PC.fieldInput({type:'status',labels:['Low','Medium','High','Urgent']},S.v.priority||'Medium',v=>{ S.v.priority=v; }); }
    else if(!c){ el=h('div',{class:'nc-empty'},'(column missing)'); }
    else el=PC.fieldInput(c,S.v[k]||'',v=>{ S.v[k]=v; if(c.type==='text'||c.type==='numbers') soft(); else render(); });
    return h('div',{class:'nc-f'},lbl,el); }
  function detailsCard(){ const t=T(); const card=h('div',{class:'nc-card'+(t&&S.client?'':' dim')},h('h2',null,h('span',{class:'nc-num'},'3'),t?t.name+' details':'Details'));
    if(!t){ card.append(h('div',{class:'nc-empty'},'Pick a case type to see its fields.')); return card; }
    if(!boardInfo[B().id]){ card.append(h('div',{class:'nc-empty'},S.err||'Loading fields…')); return card; }
    const st=firstStep(); const c=ctx(); const g=h('div',{class:'nc-fgrid'});
    (st.fields||[]).filter(k=>k!=='priority').forEach(k=>g.append(fieldBox(k,(st.req||[]).includes(k))));
    if(t.id==='ach' && S.v.check){ const d=c.bd; g.append(h('div',{class:'nc-f wide'},h('span',{class:'nc-flag'+(d>5?' bad':d>2?' warn':'')},`${d} business day${d===1?'':'s'} past check date`+(d>5?' ❌ Past the 5-day bank limit: the bank won’t allow this reversal':d>2?' ⚠️ Needs CS Manager approval (Daniel Bratta)':'')))); }
    if(t.id==='ex' && S.v.sdach==='Yes') g.append(h('div',{class:'nc-f wide'},h('span',{class:'nc-flag warn'},'⚠️ Same Day ACH goes to the Manager (Daniel Bratta) for approval first')));
    (st.ask||[]).forEach(q=>{ if(!PC.askVisible(q,c)) return; g.append(h('div',{class:'nc-f wide'},h('label',null,q.t,h('span',{class:'nc-req'},' *')),
      h('div',{class:'nc-q'},q.o.map(x=>h('button',{type:'button',class:S.a[q.k]===x?'on':'',onclick:()=>{ S.a[q.k]=x; render(); }},x))))); });
    card.append(g, h('hr',{class:'nc-sep'}));
    const g2=h('div',{class:'nc-fgrid'});
    const nm=h('input',{class:'pc-in'}); nm.value=caseName(); nm.addEventListener('input',()=>{ S.name=nm.value; });
    g2.append(h('div',{class:'nc-f wide'},h('label',null,'Case name'),nm));
    g2.append(h('div',{class:'nc-f'},h('label',null,'Owner',h('span',{class:'nc-req'},' *')),PC.fieldInput({type:'people'},S.owner,v=>{ S.owner=v; render(); },{users})));
    g2.append(fieldBox('priority',false));
    const dueAuto = t.due&&t.due.field!=='due'; if(!(st.fields||[]).includes('due')){ const auto=PC.dueFor(t,S.v,PC.today(),S.a);
      g2.append(h('div',{class:'nc-f'},h('label',null,'Due Date'),PC.fieldInput({type:'date'},S.v.due||auto,v=>{ S.v.due=v; S.v._dueEdited=true; render(); })));  }
    if(S.contacts.length){ g2.append(h('div',{class:'nc-f wide'},h('label',null,'Contacts (who asked)'),h('div',{class:'nc-contacts'},S.contacts.map(x=>{ const cb=h('input',{type:'checkbox'}); cb.checked=S.ct.includes(x.id); cb.onchange=()=>{ S.ct=cb.checked?[...S.ct,x.id]:S.ct.filter(y=>y!==x.id); }; return h('label',null,cb,x.name+(x.title?` (${x.title})`:'')); })))); }
    const dreq=(st.req||[]).includes('desc'); const ta=h('textarea',{class:'pc-in',rows:4,placeholder:'What did the client ask for? Anything the next person needs to know.'}); ta.value=S.desc;
    ta.addEventListener('input',()=>{ const was=!!S.desc.trim(); S.desc=ta.value; if(dreq && was!==!!S.desc.trim()) updateFoot(); });
    g2.append(h('div',{class:'nc-f wide'},h('label',null,'Description / Notes',dreq?h('span',{class:'nc-req'},' *'):null),ta));
    const freq=(st.req||[]).includes('files'); const fbox=h('div'); const pick=h('input',{type:'file',multiple:true,style:'display:none'});
    const addF=list=>{ S.files=S.files.concat([...list]); render(); };
    pick.onchange=()=>addF(pick.files);
    S.files.forEach((f,i)=>fbox.append(h('div',{class:'nc-file'},'📄 '+f.name,h('span',{class:'nc-x',title:'Remove',onclick:()=>{ S.files.splice(i,1); render(); }},'✕'))));
    const dz=h('div',{class:'nc-drop',onclick:()=>pick.click()},'⬆ Drag & drop files here or ',h('u',null,'browse'));
    dz.addEventListener('dragover',e=>{ e.preventDefault(); dz.classList.add('over'); }); dz.addEventListener('dragleave',()=>dz.classList.remove('over'));
    dz.addEventListener('drop',e=>{ e.preventDefault(); dz.classList.remove('over'); addF(e.dataTransfer.files||[]); });
    fbox.append(dz,pick);
    g2.append(h('div',{class:'nc-f wide'},h('label',null,'Files',freq?h('span',{class:'nc-req'},' *'):null),fbox));
    card.append(g2);
    if(S.dup.length) card.append(h('div',{class:'nc-dup'},`⚠️ ${S.client.code} already has ${S.dup.length===1?'an open':S.dup.length+' open'} ${t.name} case${S.dup.length===1?'':'s'}: `,S.dup.map((d,i)=>[i?', ':'',h('a',{onclick:()=>openItem(d.id)},d.name)]),'. Make sure this isn’t a duplicate.'));
    const foot=h('div',{class:'nc-foot',style:'margin-top:14px'}); card.append(h('hr',{class:'nc-sep'}),foot); card._foot=foot; footEl=foot; updateFoot(); return card; }
  let footEl=null;
  function updateFoot(){ const foot=footEl; if(!foot) return; foot.innerHTML=''; const m=missing(), b=blockMsg();
    foot.append(h('span',{class:'nc-missing'},b?'❌ '+b:m.length?'Still needed: '+m.join(', '):''),
      o.onCancel?h('button',{type:'button',class:'nc-btn',onclick:o.onCancel},'Cancel'):h('button',{type:'button',class:'nc-btn',onclick:reset},'Clear'),
      h('button',{type:'button',class:'nc-btn primary',disabled:!!(m.length||b||S.busy),onclick:create},S.busy?'Creating…':'Create case')); }
  function ownerName(){ return (users.find(u=>String(u.id)===String(S.owner))||{}).name||'Owner'; }
  function whoName(role){ const R=PC.ROLES[role]; if(R.person) return (users.find(u=>String(u.id)===String(R.person))||{}).name||R.label; if(R.team) return 'Tax team';
    if(role==='am'||role==='own') return ownerName();
    if(role==='any') return me.name||'You'; if(role==='save') return S.a.saver||'Dan or Mark'; return R.label; }
  function previewState(){ const st=PC.newState(S.type.id); st.a=Object.assign({},S.a); st.w=S.owner; st.s[PC.sKey(S.type.sections[0],firstStep())]=[String(me.id||0),PC.now36()]; return st; }
  let flowEl=null;
  function soft(){ if(flowEl&&flowEl.parentNode){ const n=flowCard(); flowEl.replaceWith(n); } updateFoot(); }
  function flowCard(){ const t=T(); const card=h('div',{class:'nc-card'},h('h2',null,'What happens next')); flowEl=card;
    if(!t){ card.append(h('div',{class:'nc-empty'},'Pick a case type to see its workflow and who gets it.')); return card; }
    const ev=PC.evaluate(t,previewState(),ctx());
    card.append(h('div',{style:'font-size:14px;margin-bottom:8px'},'Creates on ',h('b',null,PC.BOARDS[t.board].name),' → Open group',t.caseType?[' · Case Type = ',h('b',null,t.caseType)]:null));
    const ul=h('ul',{class:'nc-flow'}); ev.sections.forEach((s,i)=>{ const R=PC.ROLES[s.sec.role]; const on=s.applies;
      ul.append(h('li',null,h('span',{class:'nc-dot',style:`background:${R.color}`},String(i+1)),h('div',{style:'flex:1;min-width:0'},
        h('div',null,h('b',null,s.sec.n),' ',h('span',{class:'nc-who'},`${R.label}: ${whoName(s.sec.role)}`),s.sec.condText?h('span',{class:'nc-cond'},s.sec.condText+(on?'':' · skipped')):null),
        s.steps.map((x,j)=>h('div',{class:x.applies?'':'nc-skip'},(i===0&&j===0?'✅ ':'')+x.step.n+(i===0&&j===0?' (this form)':''))) ))); });
    card.append(ul); const role=ev.activeRole;
    card.append(h('div',{class:'nc-next'},role?['On submit, Owner = ',h('b',null,whoName(role)),` (${PC.ROLES[role].label}) and they get a monday notification.`]:'')); return card; }
  function reset(){ Object.assign(S,{ files:[], owner:String(me.id||''), client:o.client||null, type:null, v:{}, a:{}, ct:[], desc:'', name:null, q:'', tq:'', pick:true, dup:[], done:null }); render(); }
  function openItem(id){ try{ o.monday&&o.monday.execute('openItemCard',{itemId:Number(id),kind:'columns'}); }catch(e){} }
  async function create(){ if(S.busy) return; const t=S.type, b=B(), cl=S.client; const cols=boardInfo[b.id].cols; S.busy=true; updateFoot();
    try{
      const vals={}; const put=(id,v)=>{ if(id && cols[id]){ const x=PC.toValue(cols[id],v); if(x!=null) vals[id]=x; } };
      put(b.cols.client,[cl.id]); put(b.cols.code,cl.code); if(b.cols.caseType) put(b.cols.caseType,t.caseType);
      Object.keys(S.v).forEach(k=>{ if(k==='due'||k==='priority'||k.startsWith('_')) return; put(PC.colId(b,k),S.v[k]); });
      put(b.cols.priority,S.v.priority||'Medium'); put(b.cols.due,S.v.due||PC.dueFor(t,S.v,PC.today(),S.a));
      if(S.ct.length) put(b.cols.contacts,S.ct); if(S.desc.trim()) put(b.cols.desc,S.desc.trim());
      const st=previewState(); const ctxR={ caseOwner:S.owner, creatorId:me.id, answers:S.a };
      const ev=PC.evaluate(t,st,ctx()); const people=PC.rolePeople(ev.activeRole,ctxR);
      if(people.length) vals[b.cols.owner]={personsAndTeams:people};
      vals[b.cols.status]={label:'New'}; vals[b.cols.progress]=String(ev.progress); vals[b.cols.checklist]={text:PC.serialize(st)};
      const grp=(boardInfo[b.id].groups||[]).find(g=>/^open$/i.test(g.title))||(boardInfo[b.id].groups||[])[0];
      const r=await api(`mutation($b:ID!,$g:String,$n:String!,$v:JSON){ create_item(board_id:$b,group_id:$g,item_name:$n,column_values:$v,create_labels_if_missing:false){ id } }`,{b:String(b.id),g:grp?grp.id:null,n:caseName().trim()||t.name,v:JSON.stringify(vals)});
      const id=r.create_item.id; const step=PC.nextStep(ev); let upFail=[];
      for(const f of S.files){ try{ const ur=await o.monday.api(`mutation($file: File!){ add_file_to_column(item_id: ${Number(id)}, column_id: "${b.cols.files}", file: $file){ id } }`,{variables:{file:f}}); if(ur&&ur.errors&&ur.errors.length) throw new Error(ur.errors[0].message); }catch(e){ upFail.push(f.name); } }
      const notifyIds=people.filter(p=>p.kind==='person'&&String(p.id)!==String(me.id)).map(p=>p.id);
      if(notifyIds.length) PC.notify(api,notifyIds,id,`New ${t.name} case for ${cl.code}${step?`: your step is “${step.item.step.n}”`:''}`);
      S.done={id, name:caseName(), owner:whoName(ev.activeRole), board:b.name, upFail}; S.busy=false; o.onCreated&&o.onCreated(id,t.board); renderDone();
    }catch(e){ S.busy=false; updateFoot(); const m=String(e.message||e); alertBox(/permission|not allowed|unauthori|forbidden/i.test(m)?'You don’t have permission to add items to this board. Ask Britta to check your board access.':'Case not created: '+m); } }
  function alertBox(msg){ const f=footEl; if(f) f.prepend(h('div',{class:'nc-flag bad',style:'flex-basis:100%'},msg)); }
  function renderDone(){ root.innerHTML=''; const d=S.done; root.append(h('div',{class:'nc'},h('div',{class:'nc-card nc-ok'},h('div',{class:'big'},'✅'),h('h2',{style:'justify-content:center'},'Case created'),
    h('div',{class:'nc-empty',style:'margin-bottom:12px'},`${d.name} · ${d.board} · Owner: ${d.owner}`),d.upFail&&d.upFail.length?h('div',{class:'nc-flag bad',style:'margin-bottom:12px'},`Couldn’t upload ${d.upFail.join(', ')}. Open the case and add them in Files.`):null,
    h('div',{class:'nc-foot',style:'justify-content:center'},h('button',{type:'button',class:'nc-btn primary',onclick:()=>openItem(d.id)},'Open case'),h('button',{type:'button',class:'nc-btn',onclick:()=>{ S.done=null; reset(); }},'Start another'),o.onCancel?h('button',{type:'button',class:'nc-btn',onclick:o.onCancel},'Close'):null)))); }
  if(S.client && S.client.id && !S.client.code){ PC.loadClient(api,S.client.id).then(c=>{ if(c) pickClient(c); }); } else if(S.client) pickClient(S.client);
  render();
  return { reset };
};
})();
