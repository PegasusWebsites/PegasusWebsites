import { configured, firebaseLoadError } from "./firebase.js";
import { observeSession, isAuthorized, logout, updateUserProfile, changePassword } from "./modules/auth.js";
import { subscribeCollection, subscribeRecentActivities, createRecord, updateRecord, removeRecord, saveSettings, subscribeUserSettings } from "./modules/db.js";
import { renderDashboard } from "./modules/dashboard.js";
import { renderCompanies } from "./modules/companies.js";
import { renderFunnel } from "./modules/funnel.js";
import { renderProjects } from "./modules/projects.js";
import { renderMeetings } from "./modules/meetings.js";
import { renderProspecting, searchProspects } from "./modules/prospecting.js";
import { renderSettings } from "./modules/settings.js";
import { COMPANY_STATUSES, CONTACT_OUTCOMES, CONTACT_STATUSES } from "./modules/utils.js";
import { icon, initials, escapeHTML, textValue, isDuplicateCompany, todayISO, addCalendarDays } from "./modules/utils.js";
import { registerPWA, isPWAInstalled, promptPWAInstall, getPWAInstallInstructions } from "./pwa.js";
registerPWA();

const root=document.querySelector("#app");
let authUnsubscribe=()=>{};
const state={user:null,page:"dashboard",sidebarCollapsed:false,companies:[],projects:[],meetings:[],activities:[],settings:{},filters:{q:"",status:"",segment:"",city:"",state:"",owner:"",digital:"",from:"",to:""},sort:{by:"name",direction:"asc"},companyForm:null,projectForm:null,meetingForm:null,meetingSearch:{q:"",open:false},resultForm:null,followUpOpen:false,followUpSeen:new Set(),projectView:"list",funnel:{q:"",status:"",outcome:"",city:"",editingNotesId:""},prospect:{results:[],search:{city:"",state:"",segment:"Restaurante",phoneOnly:false,websiteFilter:"without",onlyNew:true},selected:new Set(),loading:false,error:"",progress:""},unsubscribers:[],pendingFeeds:new Set(),feedErrors:new Set(),dataReady:false};
const navItems=[{id:"dashboard",label:"Início",ico:"layout-dashboard"},{id:"prospecting",label:"Prospecção",ico:"map-pinned"},{id:"companies",label:"Empresas",ico:"building-2"},{id:"funnel",label:"Funil",ico:"filter"},{id:"meetings",label:"Reuniões",ico:"calendar-days"},{id:"projects",label:"Projetos",ico:"layers"}];

function toast(message,type="success") { const region=document.querySelector("#toast-region");if(!region)return;const node=document.createElement("div");node.className=`toast toast-${type}`;node.innerHTML=`${icon(type==="error"?"circle-alert":type==="success"?"circle-check":"info",16)}<span>${escapeHTML(message)}</span>`;region.append(node);setTimeout(()=>node.remove(),4200);window.lucide?.createIcons(); }
function stopListeners(){state.unsubscribers.forEach(unsub=>unsub?.());state.unsubscribers=[];}
function subscribeData(){stopListeners();state.pendingFeeds=new Set(["companies","projects","meetings","activities","settings"]);state.feedErrors.clear();state.dataReady=false;
  state.unsubscribers.push(subscribeCollection("companies",items=>{state.companies=items;maybeOpenFollowUps();markFeedReady("companies");render();},error=>dataError(error,"companies")));
  state.unsubscribers.push(subscribeCollection("projects",items=>{state.projects=items;markFeedReady("projects");render();},error=>dataError(error,"projects")));
  state.unsubscribers.push(subscribeCollection("meetings",items=>{state.meetings=items;markFeedReady("meetings");render();},error=>dataError(error,"meetings")));
  state.unsubscribers.push(subscribeRecentActivities(items=>{state.activities=items;markFeedReady("activities");render();},error=>dataError(error,"activities")));
  state.unsubscribers.push(subscribeUserSettings(state.user.uid,settings=>{state.settings=settings;markFeedReady("settings");render();},error=>dataError(error,"settings")));
}
function markFeedReady(name){state.pendingFeeds.delete(name);state.feedErrors.delete(name);state.dataReady=state.pendingFeeds.size===0;}
function dataError(error,name){console.error("Pegasus Hub data error",error);state.pendingFeeds.delete(name);state.feedErrors.add(name);state.dataReady=state.pendingFeeds.size===0;toast(error.code==="permission-denied"?"Acesso ao Firestore bloqueado. Confira os UIDs e as regras.":"Não foi possível sincronizar os dados.","error");render();}
function followUpItems(){
  const limit=new Date();limit.setDate(limit.getDate()+7);
  return state.companies.filter(company=>company.status==="Retornar"&&company.followUpAt&&new Date(company.followUpAt)<=limit).sort((a,b)=>new Date(a.followUpAt)-new Date(b.followUpAt));
}
function maybeOpenFollowUps(){
  const endOfToday=new Date();endOfToday.setHours(23,59,59,999);
  const unseen=state.companies.filter(company=>{
    if(company.status!=="Retornar"||!company.followUpAt||new Date(company.followUpAt)>endOfToday)return false;
    const key=company.id+"|"+company.followUpAt;
    if(state.followUpSeen.has(key))return false;
    state.followUpSeen.add(key);return true;
  });
  if(unseen.length&&!state.followUpOpen){state.followUpOpen=true;return true;}
  return false;
}function renderFollowUpModal(){
  if(!state.followUpOpen)return "";
  const items=followUpItems();
  const rows=items.map(company=>{
    const date=new Date(company.followUpAt),label=Number.isNaN(date.getTime())?"Data inválida":new Intl.DateTimeFormat("pt-BR",{dateStyle:"medium",timeStyle:"short"}).format(date);
    const phone=String(company.phone||company.whatsapp||"").replace(/\D/g,"");
    const name=textValue(company.name)||"Empresa",pref=company.contactPreference||"Ambos";
    return '<article class="followup-row"><div><strong>'+escapeHTML(name)+'</strong><span>'+escapeHTML(label)+' · '+escapeHTML(pref)+'</span></div><div class="row-actions">'+(phone&&pref!=="Somente WhatsApp"?'<a class="icon-button" title="Ligar" aria-label="Ligar para '+escapeHTML(name)+'" href="tel:'+phone+'">'+icon("phone",15)+'</a>':"")+(phone&&pref!=="Somente ligações"?'<a class="icon-button" title="Abrir WhatsApp" aria-label="Abrir WhatsApp para '+escapeHTML(name)+'" target="_blank" rel="noopener" href="'+whatsappUrl(phone)+'">'+icon("message-circle",15)+'</a>':"")+'<button class="button button-secondary button-small" data-action="go-to-followup" data-id="'+escapeHTML(company.id)+'">Abrir no funil</button></div></article>';
  }).join("");
  return '<div class="dialog-backdrop"><section class="dialog-card followup-dialog" role="dialog" aria-modal="true" aria-labelledby="followup-title"><div class="panel-heading"><div><div class="eyebrow">AGENDA COMERCIAL</div><h2 id="followup-title">Próximos retornos</h2><p>Retornos vencidos e agendados para os próximos sete dias.</p></div><button class="icon-button" data-action="close-followups" aria-label="Fechar">'+icon("x",17)+'</button></div><div class="followup-list">'+(rows||'<p class="form-hint">Nenhum retorno agendado para os próximos dias.</p>')+'</div><div class="form-actions"><button class="button button-primary" data-action="close-followups">Entendi</button></div></section></div>';
}
function renderSetup(){root.innerHTML=`<div class="setup-screen"><div class="login-brand"><img class="brand-logo" src="./assets/logo.png" alt="Pegasus Websites"><div><strong>Pegasus</strong><span>HUB</span></div></div><div class="setup-card"><div class="setup-icon">${icon("settings-2",24)}</div><div class="eyebrow">CONFIGURAÇÃO NECESSÁRIA</div><h1>Conecte seu projeto Firebase</h1><p>O Hub está pronto para receber os dados reais do seu time. Para habilitar o acesso, configure o app Web e inclua os dois UIDs aprovados.</p><div class="setup-steps"><div><b>01</b><span>Preencha <code>js/firebase-config.js</code> com a configuração pública do app Web.</span></div><div><b>02</b><span>Cadastre as duas contas no Firebase Authentication e copie seus UIDs.</span></div><div><b>03</b><span>Atualize <code>AUTHORIZED_UIDS</code> e as regras do Firestore conforme o README.</span></div></div><a class="button button-primary" href="./README.md" target="_blank">${icon("book-open",16)} Abrir instruções</a><p class="setup-footnote">Nenhum dado fictício foi adicionado. Acesso negado até que a configuração real esteja pronta.</p></div></div>`;window.lucide?.createIcons();}
function renderShell(){
  const current=navItems.find(item=>item.id===state.page)?.label||"Configurações";
  const page=state.page==="dashboard"?renderDashboard(state):state.page==="companies"?renderCompanies({companies:state.companies,filters:state.filters,editRecord:state.companyForm,settings:state.settings,sort:state.sort}):state.page==="funnel"?renderFunnel({companies:state.companies,filters:state.funnel,resultForm:state.resultForm}):state.page==="prospecting"?renderProspecting({...state.prospect,companies:state.companies}):state.page==="projects"?renderProjects({projects:state.projects,companies:state.companies,view:state.projectView,editRecord:state.projectForm}):state.page==="meetings"?renderMeetings({meetings:state.meetings,companies:state.companies,editRecord:state.meetingForm,searchQuery:state.meetingSearch.q,searchOpen:state.meetingSearch.open}):renderSettings({user:state.user,settings:state.settings});
  const syncText=state.pendingFeeds.size?"Sincronizando…":state.feedErrors.size?"Sincronização pendente":"Sincronizado";
  root.innerHTML=`<aside class="sidebar ${state.sidebarCollapsed?"is-collapsed":""}"><div class="sidebar-brand"><img class="brand-logo" src="./assets/logo.png" alt="Pegasus Websites"><div class="brand-copy"><strong>Pegasus</strong><span>HUB</span></div><button class="icon-button collapse-button" aria-label="Recolher menu" data-action="toggle-sidebar">${icon("panel-left-close",16)}</button></div><div class="workspace-label"><span class="workspace-dot"></span><span>PEGASUS WEBSITES</span><span class="workspace-chevron">⌄</span></div><nav class="side-nav" aria-label="Menu principal">${navItems.map(item=>`<button class="nav-item ${state.page===item.id?"active":""}" data-nav="${item.id}" title="${item.label}">${icon(item.ico,17)}<span>${item.label}</span>${item.id==="companies"?`<small>${state.companies.length}</small>`:""}</button>`).join("")}<div class="nav-divider"></div><button class="nav-item ${state.page==="settings"?"active":""}" data-nav="settings" title="Configurações">${icon("settings-2",17)}<span>Configurações</span></button></nav><div class="sidebar-bottom"><div class="sidebar-tip"><span>${icon("lightbulb",16)}</span><p>Uma boa conversa<br>começa com contexto.</p></div><button class="user-menu" data-nav="settings"><span class="user-avatar">${escapeHTML(initials(state.user.displayName||state.user.email))}</span><span class="user-details"><strong>${escapeHTML(state.user.displayName||"Seu perfil")}</strong><small>${escapeHTML(state.user.email||"")}</small></span><span class="user-menu-icon">${icon("chevrons-up-down",14)}</span></button></div></aside><main class="main-area"><header class="topbar"><div class="breadcrumb"><span>Pegasus Hub</span>${icon("chevron-right",14)}<strong>${current}</strong></div><div class="topbar-actions"><span class="sync-indicator ${state.feedErrors.size?"sync-error":""}"><i></i> ${syncText}</span><button class="icon-button followup-notice" aria-label="Abrir lembretes de ligação" title="Próximas ligações" data-action="open-followups">${icon("bell-ring",16)}${followUpItems().length?'<b>'+followUpItems().length+'</b>':""}</button><button class="button button-secondary install-app-button" type="button" data-action="install-app" aria-label="Instalar Pegasus Hub" title="Instalar Pegasus Hub" ${isPWAInstalled()?"hidden":""}>${icon("download",14)}<span>Instalar</span></button><button class="icon-button topbar-avatar" aria-label="Abrir configurações" data-nav="settings">${icon("user-round",16)}</button><button class="icon-button" aria-label="Encerrar sessão" title="Encerrar sessão" data-action="logout">${icon("log-out",16)}</button></div></header><div class="page-content">${page}<footer class="app-footer"><span>PEGASUS HUB <i>·</i> ${new Date().getFullYear()}</span><span>Feito para construir grandes ideias.</span></footer></div></main>${renderFollowUpModal()}`;
  document.body.classList.toggle("compact-ui",state.settings.interfaceDensity==="compact");window.lucide?.createIcons();
}
function render(){if(!state.user)return;if(!configured){renderSetup();return;}if(firebaseLoadError){renderFirebaseError();return;}const oldForm=root.querySelector("form[data-form]");const active=oldForm&&oldForm.contains(document.activeElement)?document.activeElement:null;const draft=oldForm?{kind:oldForm.dataset.form,id:oldForm.dataset.id,fields:[...oldForm.elements].filter(field=>field.name).map(field=>({name:field.name,type:field.type,value:field.value,checked:field.checked,manual:field.dataset.manual})),focusName:active?.name,caret:active&&typeof active.selectionStart==="number"?active.selectionStart:null}:null;renderShell();if(draft){const nextForm=[...root.querySelectorAll("form[data-form]")].find(form=>form.dataset.form===draft.kind&&form.dataset.id===draft.id);if(nextForm){for(const saved of draft.fields){const field=[...nextForm.elements].find(item=>item.name===saved.name);if(!field)continue;if(saved.type==="checkbox"||saved.type==="radio")field.checked=saved.checked;else field.value=saved.value;if(saved.manual)field.dataset.manual=saved.manual;}if(draft.focusName){const focused=[...nextForm.elements].find(item=>item.name===draft.focusName);focused?.focus();if(focused&&draft.caret!==null&&focused.setSelectionRange)try{focused.setSelectionRange(draft.caret,draft.caret);}catch{}}}}}
function renderFirebaseError(){root.innerHTML=`<div class="setup-screen"><div class="setup-card"><div class="setup-icon">${icon("wifi-off",24)}</div><div class="eyebrow">CONEXÃO INDISPONÍVEL</div><h1>Não foi possível carregar o Firebase</h1><p>Confira sua conexão e a configuração em <code>js/firebase-config.js</code>. O app não libera acesso aos dados até que a conexão seja estabelecida.</p><a class="button button-primary" href="./README.md" target="_blank">${icon("book-open",16)} Abrir instruções</a></div></div>`;window.lucide?.createIcons();}
function navigate(page){if(!["dashboard","prospecting","companies","funnel","meetings","projects","settings"].includes(page))return;state.page=page;state.companyForm=null;state.projectForm=null;state.meetingForm=null;state.resultForm=null;render();window.scrollTo({top:0,behavior:"smooth"});}

if(!configured)renderSetup();
else if(firebaseLoadError)renderFirebaseError();
else observeSession(user=>{
  if(!user||!isAuthorized(user)){stopListeners();if(user)logout().catch(()=>{});location.replace("./login.html");return;}
  state.user=user;subscribeData();render();
}).then(unsubscribe=>{authUnsubscribe=unsubscribe;}).catch(()=>renderFirebaseError());
window.addEventListener("pagehide",()=>{authUnsubscribe();stopListeners();},{once:true});
window.addEventListener("pegasus-app-installed",()=>render());
window.setInterval(()=>{if(maybeOpenFollowUps())render();},60000);

root.addEventListener("click",async event=>{
  const nav=event.target.closest("[data-nav]");if(nav){event.preventDefault();if(nav.dataset.filter!==undefined){state.filters.status=nav.dataset.filter==="all"?"":nav.dataset.filter;}navigate(nav.dataset.nav);if(nav.dataset.action==="new-company"){state.companyForm={};render();}return;}
  const button=event.target.closest("[data-action]");if(!button)return;const action=button.dataset.action;
  if(action==="toggle-sidebar"){state.sidebarCollapsed=!state.sidebarCollapsed;render();}if(action==="install-app"){try{const result=await promptPWAInstall();if(result.outcome==="unavailable"){toast(getPWAInstallInstructions(),"info");}else if(result.outcome==="accepted"){toast("Pegasus Hub instalado no dispositivo.");}else if(result.outcome==="dismissed"){toast("Instalação cancelada.","info");}else if(result.outcome==="installed"){toast("O Pegasus Hub já está instalado.","info");}}catch{toast("O navegador não conseguiu abrir a instalação. Use o menu do navegador.","error");}return;}
  if(action==="open-result"){const company=state.companies.find(item=>item.id===button.dataset.id);if(company){state.resultForm={companyId:company.id,outcome:"",status:CONTACT_STATUSES.includes(company.status)?company.status:"",contactPreference:company.contactPreference||"Ambos",followUpAt:company.followUpAt||defaultReturnAt()};render();}return;}
  if(action==="close-result"){state.resultForm=null;render();return;}
  if(action==="open-followups"){const endOfToday=new Date();endOfToday.setHours(23,59,59,999);state.companies.forEach(company=>{if(company.status==="Retornar"&&company.followUpAt&&new Date(company.followUpAt)<=endOfToday)state.followUpSeen.add(company.id+"|"+company.followUpAt);});state.followUpOpen=true;render();return;}
  if(action==="close-followups"){state.followUpOpen=false;render();return;}
  if(action==="go-to-followup"){const company=state.companies.find(item=>item.id===button.dataset.id);state.followUpOpen=false;if(company){state.funnel.q=textValue(company.name);state.funnel.status="Retornar";navigate("funnel");}else render();return;}
  if(action==="new-meeting"){state.page="meetings";state.resultForm=null;state.meetingForm={};state.meetingSearch={q:"",open:false};render();return;}
  if(action==="close-meeting-form"){state.meetingForm=null;state.meetingSearch={q:"",open:false};render();return;}
  if(action==="choose-meeting-company"){const company=state.companies.find(item=>item.id===button.dataset.id);if(company){const label=[textValue(company.name),[textValue(company.city),textValue(company.state),textValue(company.phone||company.whatsapp)].filter(Boolean).join(" · ")].filter(Boolean).join(" — ");state.meetingForm={...(state.meetingForm||{}),companyId:company.id,companySearch:label};state.meetingSearch={q:label,open:false};render();}return;}
  if(action==="edit-meeting"){state.meetingForm=state.meetings.find(item=>item.id===button.dataset.id)||null;state.meetingSearch={q:"",open:false};render();return;}
  if(action==="delete-meeting"){const meeting=state.meetings.find(item=>item.id===button.dataset.id);if(meeting&&confirm("Excluir esta reunião?")){try{await removeRecord("meetings",meeting.id);await addActivity("Reunião removida",meeting.title||meeting.companyName,"calendar-x");toast("Reunião excluída.");}catch(error){toast(error.code==="permission-denied"?"Publique as regras do Firestore atualizadas para usar reuniões.":"Não foi possível excluir a reunião.","error");}}return;}  if(action==="logout"){try{await logout();}catch(error){toast("Não foi possível encerrar a sessão.","error");}}
  if(action==="new-company"){state.page="companies";state.companyForm={};render();}
  if(action==="close-company-form"){state.companyForm=null;render();}
  if(action==="edit-company"){state.companyForm=state.companies.find(item=>item.id===button.dataset.id)||null;render();window.scrollTo({top:0,behavior:"smooth"});}
  if(action==="edit-funnel-company"){const item=state.companies.find(company=>company.id===button.dataset.id);if(item){state.page="companies";state.companyForm=item;render();window.scrollTo({top:0,behavior:"smooth"});}}
  if(action==="edit-funnel-notes"){state.funnel.editingNotesId=button.dataset.id;render();}
  if(action==="cancel-funnel-notes"){state.funnel.editingNotesId="";render();}
  if(action==="save-funnel-notes"){const item=state.companies.find(company=>company.id===button.dataset.id);const field=[...root.querySelectorAll("[data-funnel-notes]")].find(input=>input.dataset.funnelNotes===button.dataset.id);if(item&&field){try{await updateRecord("companies",item.id,{notes:field.value.trim()});state.funnel.editingNotesId="";await addActivity("Observações atualizadas",item.name,"notebook-pen");toast("Observações salvas.");render();}catch(error){console.error(error);toast(error.code==="permission-denied"?"As regras do Firestore bloquearam esta alteração. Publique o arquivo firestore.rules atualizado.":"Não foi possível salvar as observações.","error");}}}
  if(action==="delete-company"){const item=state.companies.find(c=>c.id===button.dataset.id);if(item&&confirm(`Excluir ${item.name}? Esta ação não pode ser desfeita.`)){try{await removeRecord("companies",item.id);await addActivity("Empresa removida",item.name,"trash-2");toast("Empresa excluída.");}catch{toast("Não foi possível excluir a empresa.","error");}}}
  if(action==="clear-funnel-filters"){state.funnel={q:"",status:"",outcome:"",city:"",editingNotesId:""};render();}
  if(action==="clear-company-filters"){state.filters={q:"",status:"",segment:"",city:"",state:"",owner:"",digital:"",from:"",to:""};render();}
  if(action==="sort-companies"){const next=button.dataset.sort;state.sort={by:next,direction:state.sort.by===next&&state.sort.direction==="asc"?"desc":"asc"};render();}
  if(action==="new-project"){state.projectForm={};render();}
  if(action==="close-project-form"){state.projectForm=null;render();}
  if(action==="edit-project"){state.projectForm=state.projects.find(item=>item.id===button.dataset.id)||null;render();window.scrollTo({top:0,behavior:"smooth"});}
  if(action==="delete-project"){const item=state.projects.find(p=>p.id===button.dataset.id);if(item&&confirm(`Excluir o projeto ${item.name}? Esta ação não pode ser desfeita.`)){try{await removeRecord("projects",item.id);await addActivity("Projeto removido",item.name,"trash-2");toast("Projeto excluído.");}catch{toast("Não foi possível excluir o projeto.","error");}}}
  if(action==="project-view"){state.projectView=button.dataset.view;render();}
  if(action==="save-prospect"){const prospect=state.prospect.results.find(item=>item.osmId===button.dataset.osm);if(prospect)await saveProspects([prospect]);}
  if(action==="manual-verify"){const prospect=state.prospect.results.find(item=>item.osmId===button.dataset.osm);if(prospect){prospect.digitalStatus="Ausência verificada manualmente";prospect.websiteVerified=true;const record=state.companies.find(c=>c.osmId===prospect.osmId);if(record){try{await updateRecord("companies",record.id,{digitalStatus:prospect.digitalStatus});await addActivity("Presença digital verificada",record.name,"badge-check");toast("Verificação registrada no CRM.");}catch{toast("Não foi possível salvar a verificação.","error");}}else toast("Verificação registrada. Salve a empresa no CRM para manter este dado.","info");render();}}
  if(action==="save-selected"){const selected=state.prospect.results.filter(item=>state.prospect.selected.has(item.osmId));await saveProspects(selected);}
  if(action==="select-all"){const available=state.prospect.results.filter(item=>!state.companies.some(c=>c.osmId===item.osmId));state.prospect.selected=button.checked?new Set(available.map(item=>item.osmId)):new Set();render();}
});

root.addEventListener("change",async event=>{
  const resultField=event.target.closest('form[data-form="result"] [name="outcome"], form[data-form="result"] [name="status"], form[data-form="result"] [name="contactPreference"]');
  if(resultField&&state.resultForm){state.resultForm[resultField.name]=resultField.value;const company=state.companies.find(item=>item.id===state.resultForm.companyId);if(resultField.name==="outcome"&&resultField.value==="Não atendeu"&&Number(company?.noAnswerAttempts||0)===0&&!state.resultForm.followUpAt)state.resultForm.followUpAt=defaultReturnAt();if(resultField.name==="status"&&resultField.value!=="Retornar")state.resultForm.followUpAt="";render();return;}  const funnelFilter=event.target.closest("[data-funnel-filter]");if(funnelFilter){state.funnel[funnelFilter.dataset.funnelFilter]=funnelFilter.value;renderPreservingFunnelFilter(funnelFilter.dataset.funnelFilter);return;}
  const input=event.target.closest("[data-filter-key]");if(input){state.filters[input.dataset.filterKey]=input.value;renderPreservingFilter(input.dataset.filterKey);}
  const check=event.target.closest("[data-select-prospect]");if(check){if(check.checked)state.prospect.selected.add(check.dataset.selectProspect);else state.prospect.selected.delete(check.dataset.selectProspect);render();}
  if(event.target.matches('form[data-form="project"] [name="startDate"]')){const due=root.querySelector('form[data-form="project"] [name="dueDate"]');if(due&&!due.dataset.manual)due.value=addCalendarDays(event.target.value,7);}
});
root.addEventListener("input",event=>{const companySearch=event.target.closest('form[data-form="meeting"] [name="companySearch"]');if(companySearch){state.meetingSearch={q:companySearch.value,open:Boolean(companySearch.value.trim())};state.meetingForm={...(state.meetingForm||{}),companyId:"",companySearch:companySearch.value};render();return;}const funnelInput=event.target.closest('[data-funnel-filter="q"], [data-funnel-filter="city"]');if(funnelInput){state.funnel[funnelInput.dataset.funnelFilter]=funnelInput.value;renderPreservingFunnelFilter(funnelInput.dataset.funnelFilter);return;}if(event.target.matches('form[data-form="project"] [name="dueDate"]'))event.target.dataset.manual="true";const input=event.target.closest('[data-filter-key="q"], [data-filter-key="city"], [data-filter-key="state"]');if(!input)return;state.filters[input.dataset.filterKey]=input.value;renderPreservingFilter(input.dataset.filterKey,input.selectionStart);});
function renderPreservingFunnelFilter(key){render();const input=[...root.querySelectorAll("[data-funnel-filter]")].find(item=>item.dataset.funnelFilter===key);if(input){input.focus();if(input.setSelectionRange)input.setSelectionRange(input.value.length,input.value.length);}}
function renderPreservingFilter(key,position){render();const input=root.querySelector(`[data-filter-key="${key}"]`);if(input){input.focus();if(position!==undefined&&input.setSelectionRange)input.setSelectionRange(position,position);}}

root.addEventListener("submit",async event=>{
  const form=event.target.closest("form[data-form]");if(!form)return;event.preventDefault();const kind=form.dataset.form;const values=Object.fromEntries(new FormData(form));const submit=form.querySelector('[type="submit"]');if(submit)submit.disabled=true;
  try {
    if(kind==="company"){
      const previous=state.companies.find(c=>c.id===form.dataset.id);
      const data={name:values.name.trim(),contactName:values.contactName.trim(),segment:values.segment,phone:values.phone.trim(),whatsapp:values.whatsapp.trim(),email:values.email.trim(),instagram:values.instagram.trim(),site:values.site.trim(),address:values.address.trim(),city:values.city.trim(),state:values.state.trim().toUpperCase().slice(0,2),ownerName:values.ownerName.trim()||state.user.displayName||state.user.email,source:values.source,status:previous?.status||"Nova",digitalStatus:values.digitalStatus,lastContactAt:previous?.lastContactAt||"",contactOutcome:previous?.contactOutcome||"",contactPreference:previous?.contactPreference||"",followUpAt:previous?.followUpAt||"",noAnswerAttempts:Number(previous?.noAnswerAttempts)||0,notes:values.notes.trim(),doNotContact:form.elements.doNotContact.checked,ownerUid:previous?.ownerUid||state.user.uid};
      if(!data.name)throw new Error("Informe o nome da empresa.");
      if(!form.dataset.id&&isDuplicateCompany(data,state.companies))throw new Error("Esta empresa parece já estar no CRM. Confira o nome, a cidade e os contatos antes de salvar.");
      if(form.dataset.id){await updateRecord("companies",form.dataset.id,data);await addActivity("Empresa atualizada",data.name,"pencil");toast("Empresa atualizada.");}
      else{await createRecord("companies",data);await addActivity("Empresa adicionada",data.name,"building-2");toast("Empresa adicionada ao CRM.");}
      state.companyForm=null;render();
    }    if(kind==="result"){
      const company=state.companies.find(item=>item.id===form.dataset.id);
      if(!company)throw new Error("A empresa não está mais disponível.");
      if(!CONTACT_OUTCOMES.includes(values.outcome))throw new Error("Escolha o que aconteceu.");
      const noAnswer=values.outcome==="Não atendeu",previousAttempts=Number(company.noAnswerAttempts)||0;
      const status=noAnswer?(previousAttempts>=1?"Sem resposta":"Retornar"):values.status;
      if(!noAnswer&&!CONTACT_STATUSES.includes(status))throw new Error("Escolha a situação comercial.");
      const followUpAt=noAnswer&&previousAttempts===0?(values.followUpAt||defaultReturnAt()):status==="Retornar"?values.followUpAt:"";
      if(status==="Retornar"&&!followUpAt)throw new Error("Informe o dia e o horário do próximo retorno.");
      if(status==="Retornar"&&new Date(followUpAt)<=new Date())throw new Error("Escolha um horário futuro para o retorno.");
      const data={contactOutcome:values.outcome,status,lastContactAt:todayISO(),followUpAt,noAnswerAttempts:noAnswer?previousAttempts+1:0};
      data.contactPreference=noAnswer?"Somente ligações":(["Ambos","Somente WhatsApp","Somente ligações"].includes(values.contactPreference)?values.contactPreference:"Ambos");
      await updateRecord("companies",company.id,data);
      await addActivity("Resultado do contato",company.name+": "+values.outcome+" · "+status,status==="Retornar"?"calendar-clock":"clipboard-check");
      state.resultForm=null;toast(status==="Retornar"?"Resultado salvo e retorno agendado.":"Resultado salvo.");render();
    }    if(kind==="project"){
      const startDate=values.startDate||todayISO();const dueDate=values.dueDate||plusDays(startDate,7);const data={name:values.name.trim(),companyId:values.companyId||"",ownerName:values.ownerName.trim()||state.user.displayName||state.user.email,status:values.status,progress:Math.min(100,Math.max(0,Number(values.progress)||0)),startDate,dueDate,siteUrl:values.siteUrl.trim(),repositoryUrl:values.repositoryUrl.trim(),description:values.description.trim(),notes:values.notes.trim(),ownerUid:form.dataset.id?state.projects.find(p=>p.id===form.dataset.id)?.ownerUid||state.user.uid:state.user.uid};
      if(form.dataset.id){await updateRecord("projects",form.dataset.id,data);await addActivity("Projeto atualizado",data.name,"layers");toast("Projeto atualizado.");}else{await createRecord("projects",data);await addActivity("Projeto criado",data.name,"layers");toast("Projeto criado.");}state.projectForm=null;render();
    }
    if(kind==="meeting"){
      const company=state.companies.find(item=>item.id===values.companyId);
      if(!company)throw new Error("Selecione uma empresa cadastrada.");
      if(!values.startsAt)throw new Error("Informe a data e a hora da reunião.");
      const companyName=textValue(company.name)||"Empresa";
      const data={title:values.title.trim()||"Reunião com "+companyName,companyId:company.id,companyName,startsAt:values.startsAt,status:values.status||"Agendada",notes:values.notes.trim(),ownerName:state.user.displayName||state.user.email,ownerUid:form.dataset.id?state.meetings.find(item=>item.id===form.dataset.id)?.ownerUid||state.user.uid:state.user.uid};
      if(form.dataset.id){await updateRecord("meetings",form.dataset.id,data);await addActivity("Reunião atualizada",data.title,"calendar-days");toast("Reunião atualizada.");}
      else{await createRecord("meetings",data);await addActivity("Reunião marcada",data.title,"calendar-days");toast("Reunião marcada.");}
      state.meetingForm=null;state.meetingSearch={q:"",open:false};render();
    }    if(kind==="prospect-search"){
      state.prospect.search={city:values.city.trim(),state:values.state.trim(),segment:values.segment,phoneOnly:form.elements.phoneOnly.checked,websiteFilter:values.websiteFilter,onlyNew:form.elements.onlyNew.checked};state.prospect.loading=true;state.prospect.error="";state.prospect.selected=new Set();render();
      try{state.prospect.results=await searchProspects({...state.prospect.search,getAuthToken:()=>state.user.getIdToken(),onProgress:message=>{state.prospect.progress=message;render();}});}catch(error){state.prospect.error=error.message;state.prospect.results=[];}finally{state.prospect.loading=false;state.prospect.progress="";render();}
    }
    if(kind==="profile"){const name=values.displayName.trim();await updateUserProfile(name);await createOrUpdateUser(name);toast("Perfil atualizado.");render();}
    if(kind==="message"){await saveSettings(state.user.uid,{outreachTemplate:values.outreachTemplate.trim()});toast("Mensagem padrão atualizada.");}
    if(kind==="interface"){await saveSettings(state.user.uid,{interfaceDensity:values.interfaceDensity});toast("Preferência de interface salva.");}
    if(kind==="password"){if(values.newPassword!==values.confirmPassword)throw new Error("A confirmação da nova senha não corresponde.");await changePassword(values.currentPassword,values.newPassword);toast("Senha alterada com sucesso.");form.reset();}
  }catch(error){console.error(error);toast(error.message||"Não foi possível salvar as alterações.","error");if(submit)submit.disabled=false;}
});

async function saveProspects(items){const existing=state.companies.slice();let saved=0;for(const item of items){const data={name:item.name,contactName:"",segment:item.segment||state.prospect.search.segment,phone:item.phone,whatsapp:item.phone,email:"",instagram:"",site:item.site,address:item.address,city:item.city,state:item.state,ownerName:state.user.displayName||state.user.email,source:"Prospecção",status:"Nova",digitalStatus:item.websiteVerified?"Ausência verificada manualmente":item.digitalStatus,lastContactAt:"",notes:"Importado da busca "+(item.provider||"OpenStreetMap")+" ("+item.osmId+")."+(item.taxId?" CNPJ: "+item.taxId+".":"")+(item.provider==="CNPJá"&&item.category?" Atividade principal: "+item.category+".":"")+(item.lat&&item.lon?" Coordenadas: "+item.lat+", "+item.lon+".":""),doNotContact:false,osmId:item.osmId,taxId:item.taxId||"",latitude:item.lat??null,longitude:item.lon??null,ownerUid:state.user.uid};if(isDuplicateCompany(data,existing))continue;try{await createRecord("companies",data);existing.push(data);saved++;}catch(error){console.error(error);}}
  state.prospect.selected=new Set();if(saved)await addActivity("Empresas salvas da prospecção",`${saved} ${saved===1?"empresa adicionada":"empresas adicionadas"}`,"map-pinned");toast(saved?`${saved} ${saved===1?"empresa adicionada":"empresas adicionadas"} ao CRM.`:"As empresas selecionadas já existem no CRM ou não puderam ser salvas.",saved?"success":"info");render();}
async function addActivity(title,description,ico){try{await createRecord("activities",{title:textValue(title),description:textValue(description),icon:ico,ownerUid:state.user.uid});}catch(error){console.warn("Activity not recorded",error);}}
async function createOrUpdateUser(displayName){try{const {saveUserDoc}=await import("./modules/db.js");await saveUserDoc(state.user.uid,{displayName,email:state.user.email});}catch(error){console.warn(error);}}
function plusDays(date,days){return addCalendarDays(date,days);}
function defaultReturnAt(){return addCalendarDays(todayISO(),1)+"T09:00";}



