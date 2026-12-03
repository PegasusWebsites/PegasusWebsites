import { COMPANY_STATUSES, escapeHTML, fmtShortDate, daysUntil, icon, emptyState, todayISO } from "./utils.js";

export function renderDashboard({companies,projects,meetings=[],activities}) {
  const counts = Object.fromEntries(COMPANY_STATUSES.map(status=>[status,companies.filter(item=>item.status===status).length]));
  const today=todayISO(), month=today.slice(0,7);
  const dueSoon = projects.filter(p=>p.status!=="Entregue" && daysUntil(p.dueDate)!==null && daysUntil(p.dueDate)>=0 && daysUntil(p.dueDate)<=3).length;
  const overdue = projects.filter(p=>p.status!=="Entregue" && daysUntil(p.dueDate)!==null && daysUntil(p.dueDate)<0).length;
  const activeProjects = projects.filter(p=>p.status!=="Entregue").length;
  const converted = counts.Cliente || 0;
  const conversion = companies.length ? Math.round(converted/companies.length*100) : 0;
  const contactsThisMonth=companies.filter(c=>String(c.lastContactAt||"").slice(0,7)===month).length;
  const meetingsToday=meetings.filter(m=>m.status==="Agendada"&&String(m.startsAt||"").slice(0,10)===today).length;
  const returnsToday=companies.filter(c=>c.status==="Retornar"&&String(c.followUpAt||"").slice(0,10)===today).length;
  const cards = [
    ["Empresas","building-2",companies.length,"No CRM","all"],
    ["Contatos no mês","phone-call",contactsThisMonth,"Empresas contatadas este mês","all"],
    ["Interessadas","heart",counts.Interessada,"Demonstraram interesse","Interessada"],
    ["Em negociação","handshake",counts["Em negociação"],"Em conversa comercial","Em negociação"],
    ["Clientes","trophy",converted,"Convertidas","Cliente"],
    ["Retornos hoje","calendar-clock",returnsToday,"Ligações ou mensagens previstas","Retornar"],
    ["Reuniões hoje","calendar-days",meetingsToday,"Encontros na agenda","all"]
  ];
  const max = Math.max(1,...COMPANY_STATUSES.map(s=>counts[s]));
  const tasks=[
    ...companies.filter(c=>c.status==="Retornar"&&String(c.followUpAt||"").slice(0,10)===today).map(c=>({type:"Retorno",title:escapeHTML(c.name||"Empresa"),detail:timeLabel(c.followUpAt),nav:"funnel",filter:"Retornar",ico:"phone-call"})),
    ...meetings.filter(m=>m.status==="Agendada"&&String(m.startsAt||"").slice(0,10)===today).map(m=>({type:"Reunião",title:escapeHTML(m.companyName||m.title||"Empresa"),detail:timeLabel(m.startsAt),nav:"meetings",ico:"calendar-days"})),
    ...projects.filter(p=>p.status!=="Entregue"&&String(p.dueDate||"").slice(0,10)===today).map(p=>({type:"Prazo de projeto",title:escapeHTML(p.name||"Projeto"),detail:"Entrega prevista para hoje",nav:"projects",ico:"layers"}))
  ].sort((a,b)=>a.detail.localeCompare(b.detail,"pt-BR"));
  const tasksPanel=`<article class="panel today-tasks-panel"><div class="panel-heading"><div><h2>Tarefas de hoje</h2><p>Retornos, reuniões e prazos já marcados</p></div><span class="panel-meta">${tasks.length} ${tasks.length===1?"tarefa":"tarefas"}</span></div>${tasks.length?`<div class="today-task-list">${tasks.map(task=>`<button class="today-task" data-nav="${task.nav}" ${task.filter?`data-filter="${task.filter}"`:""}><span class="today-task-icon">${icon(task.ico,15)}</span><span class="today-task-copy"><small>${task.type}</small><strong>${task.title}</strong></span><time>${escapeHTML(task.detail)}</time></button>`).join("")}</div>`:emptyState("Dia livre por enquanto","Os retornos, reuniões e prazos marcados para hoje aparecerão aqui.","calendar-check")}</article>`;
  return `<section class="page-heading"><div><div class="eyebrow">VISÃO GERAL</div><h1>Bom dia, vamos avançar?</h1><p>Acompanhe os contatos, as oportunidades e as tarefas de hoje.</p></div><button class="button button-primary" data-nav="companies" data-action="new-company">${icon("plus",16)} Nova empresa</button></section>
    <section class="kpi-grid">${cards.map(([title,ico,value,sub,filter])=>`<button class="kpi-card" data-nav="companies" data-filter="${escapeHTML(filter)}"><div class="kpi-top"><span>${title}</span><span class="kpi-icon">${icon(ico,17)}</span></div><strong>${value}</strong><small>${sub}</small><span class="kpi-arrow">${icon("arrow-up-right",14)}</span></button>`).join("")}</section>
    <section class="dashboard-grid"><article class="panel chart-panel"><div class="panel-heading"><div><h2>Pipeline comercial</h2><p>Empresas por etapa</p></div><span class="panel-meta">${companies.length} no total</span></div><div class="pipeline-chart">${COMPANY_STATUSES.map(status=>`<button class="pipeline-item" data-nav="companies" data-filter="${escapeHTML(status)}"><span class="pipeline-label">${escapeHTML(status)}</span><span class="pipeline-track"><span style="width:${Math.round(counts[status]/max*100)}%"></span></span><b>${counts[status]}</b></button>`).join("")}</div></article>${tasksPanel}</section>
    <section class="panel projects-summary dashboard-projects"><div class="panel-heading"><div><h2>Projetos ativos</h2><p>Prazo e andamento</p></div><button class="text-button" data-nav="projects">Ver projetos ${icon("arrow-right",14)}</button></div><div class="project-mini-stats"><div><strong>${activeProjects}</strong><span>Em andamento</span></div><div class="warning-stat"><strong>${dueSoon}</strong><span>Vencem em 3 dias</span></div><div class="danger-stat"><strong>${overdue}</strong><span>Atrasados</span></div></div>${projects.filter(p=>p.status!=="Entregue").slice(0,3).map(p=>`<button class="mini-project" data-nav="projects"><span class="mini-project-dot"></span><span class="mini-project-name">${escapeHTML(p.name||"Projeto sem nome")}</span><span class="mini-project-date">${fmtShortDate(p.dueDate)}</span></button>`).join("") || emptyState("Nenhum projeto ativo","Cadastre um projeto para acompanhar prazos.","layers")}</section>
    <section class="panel activity-panel"><div class="panel-heading"><div><h2>Atividade recente</h2><p>Últimas atualizações do time</p></div></div>${activities.length ? `<div class="activity-list">${activities.slice(0,8).map(a=>`<div class="activity-row"><span class="activity-icon">${icon(a.icon||"activity",15)}</span><div><strong>${escapeHTML(a.title||"Atualização")}</strong><p>${escapeHTML(a.description||"")}</p></div><time>${fmtShortDate(a.createdAt)}</time></div>`).join("")}</div>` : emptyState("Seu histórico começa aqui","As atividades comerciais registradas aparecerão neste espaço.","activity")}</section>
    <button class="conversion-strip" data-nav="companies" data-filter="Cliente"><span class="conversion-icon">${icon("trending-up",18)}</span><span class="conversion-copy"><strong>Taxa de conversão</strong><span>Empresas que se tornaram clientes</span></span><b>${conversion}%</b><span class="conversion-track"><span style="width:${conversion}%"></span></span>${icon("arrow-up-right",14)}</button>`;
}
function timeLabel(value){const date=new Date(value);return Number.isNaN(date.getTime())?"Horário a confirmar":new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit"}).format(date);}
