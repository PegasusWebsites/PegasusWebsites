(function(){
"use strict";

var S = window.SITE || {};
var root = document.documentElement;
var $ = function(s,c){ return (c||document).querySelector(s); };
var $$ = function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
var clamp = function(v,a,b){ return Math.max(a,Math.min(b,v)); };

var phone = String(S.whatsapp || "").replace(/\D/g,"");
function buildWhatsAppUrl(message){
 var base = phone.length >= 10 && phone.length <= 15 ? "https://wa.me/"+phone : "https://wa.me/";
 return base+"?text="+encodeURIComponent(message || S.message || "Olá! Conheci a Pegasus Websites pelo site e gostaria de solicitar um orçamento.");
}
var wa = buildWhatsAppUrl(S.message);
var instagramUrl = S.instagram || "https://www.instagram.com/pegasuswebsites.br/";

var whatsappIcon = '<svg class="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.173.198-.297.297-.495.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.711.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.36-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.453 4.438-9.89 9.894-9.89 2.645.001 5.13 1.032 6.988 2.89a9.825 9.825 0 012.893 6.994c-.003 5.452-4.44 9.89-9.893 9.89m8.413-18.304A11.815 11.815 0 0012.044.005C5.487.005.154 5.337.152 11.894c0 2.105.55 4.17 1.594 5.98L0 24l6.28-1.647a11.9 11.9 0 005.707 1.45h.005c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.51-8.42z"></path></svg>';
var instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" class="instagram-dot"></circle></svg>';

/* Símbolo da marca em vetor: sem fundo, nítido em qualquer tamanho e nos dois temas. */
var mark = '<svg viewBox="160 290 890 670" aria-hidden="true"><path fill="currentColor" d="M176 310C205 420 330 505 677 557L879 333L885 451L1030 582L992 649L944 630L890 629C870 627 855 622 843 613L741 745L879 939H682L533 739L615 632C400 615 215 500 176 310ZM334 751C385 782 455 798 533 802L605 895C480 880 370 825 334 751Z"/><path fill="#168bff" d="M221 538C260 610 390 665 586 671L533 739L548 759C390 757 245 672 221 538Z"/><circle style="fill:var(--bg)" cx="898" cy="532" r="19"/></svg>';
var logo = '<a class="logo" href="index.html" aria-label="Pegasus Websites, início">'+mark+'<span class="logo-text"><b>Pegasus</b><small>Websites</small></span></a>';

var links = [
 ["Benefícios","beneficios"],["Serviços","servico"],["Projetos","portfolio"],["Processo","processo"],["Perguntas","faq"]
];
var onHome = !!$("#hero");
var href = function(id){ return (onHome ? "#" : "index.html#")+id; };

/* ---------- cabeçalho ---------- */
var header = $("#site-header");
if(header){
 header.className = "top";
 header.innerHTML =
  '<div class="bar">'+logo+
  '<nav class="nav" aria-label="Navegação principal"><span class="nav-glide" aria-hidden="true"></span>'+
  links.map(function(l){ return '<a href="'+href(l[1])+'" data-id="'+l[1]+'">'+l[0]+'</a>'; }).join("")+
  '</nav><div class="tools">'+
  '<button class="ico" id="theme" type="button"></button>'+
  '<a class="btn btn-primary header-quote" href="'+href("contato")+'">Solicitar orçamento</a>'+
  '<button class="ico menu-btn" id="menu" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Abrir menu"><i></i><i></i></button>'+
  '</div></div>'+
  '<nav class="mnav" id="mnav" aria-label="Navegação mobile">'+
  links.concat([["Contato","contato"]]).map(function(l,i){ return '<a class="l" style="--i:'+i+'" href="'+href(l[1])+'">'+l[0]+'</a>'; }).join("")+
  '<a class="btn btn-primary" href="'+href("contato")+'">Solicitar orçamento</a></nav>';

 var sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.500 12h2M19.500 12h2M5.200 5.200l1.400 1.400M17.400 17.400l1.400 1.400M18.800 5.200l-1.400 1.400M6.600 17.400l-1.400 1.400"/></svg>';
 var moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/></svg>';
 var themeButton = $("#theme");
 var applyTheme = function(dark){
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.innerHTML = dark ? sun : moon;
  themeButton.setAttribute("aria-label",dark ? "Ativar modo claro" : "Ativar modo escuro");
  var meta = $('meta[name="theme-color"]');
  if(meta) meta.content = dark ? "#05070d" : "#fbfbfd";
 };
 applyTheme(root.dataset.theme !== "light");
 themeButton.addEventListener("click",function(){
  var dark = root.dataset.theme === "light";
  try{ localStorage.setItem("theme",dark ? "dark" : "light"); }catch(e){}
  applyTheme(dark);
 });

 var menu = $("#menu");
 var setMenu = function(open){
  header.classList.toggle("open",open);
  document.body.classList.toggle("menu-lock",open);
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open ? "Fechar menu" : "Abrir menu");
 };
 menu.addEventListener("click",function(){ setMenu(!header.classList.contains("open")); });
 $("#mnav").addEventListener("click",function(e){ if(e.target.closest("a")) setMenu(false); });
 document.addEventListener("keydown",function(e){
  if(e.key === "Escape" && header.classList.contains("open")){ setMenu(false); menu.focus(); }
 });
 window.matchMedia("(min-width:1021px)").addEventListener("change",function(e){ if(e.matches) setMenu(false); });

 /* pílula que acompanha o cursor e a seção atual */
 var nav = $(".nav",header);
 var glide = $(".nav-glide",nav);
 var navLinks = $$("a",nav);
 var active = null;
 var moveGlide = function(a){
  if(!a){ glide.style.opacity = "0"; return; }
  glide.style.opacity = "1";
  glide.style.width = a.offsetWidth+"px";
  glide.style.transform = "translateX("+a.offsetLeft+"px)";
 };
 navLinks.forEach(function(a){ a.addEventListener("pointerenter",function(){ moveGlide(a); }); });
 nav.addEventListener("pointerleave",function(){ moveGlide(active); });
 var setActive = function(id){
  var next = navLinks.filter(function(a){ return a.dataset.id === id; })[0] || null;
  if(next === active) return;
  if(active) active.classList.remove("active");
  active = next;
  if(active) active.classList.add("active");
  moveGlide(active);
 };
}

/* ---------- rodapé e canais flutuantes ---------- */
var footer = $("#site-footer");
var dock;
if(footer){
 footer.className = "foot";
 footer.innerHTML =
  '<div class="wrap"><div class="foot-main"><div class="foot-brand">'+logo+
  '<p>Dê asas ao seu negócio. Landing pages feitas para apresentar sua marca com clareza.</p></div>'+
  '<nav aria-label="Navegação no rodapé"><h2>Navegação</h2><ul>'+
  links.map(function(l){ return '<li><a href="'+href(l[1])+'">'+l[0]+'</a></li>'; }).join("")+
  '<li><a href="'+href("contato")+'">Orçamento</a></li></ul></nav>'+
  '<nav aria-label="Canais de contato"><h2>Fale com a gente</h2><ul class="one"><li><a href="'+wa+'">WhatsApp</a></li>'+
  '<li><a href="'+instagramUrl+'" target="_blank" rel="noopener noreferrer">Instagram</a></li></ul></nav></div><div class="foot-bottom"><span>© '+new Date().getFullYear()+' Pegasus Websites. Todos os direitos reservados.</span>'+
  '<a href="privacidade.html">Política de privacidade</a></div></div>';

 dock = document.createElement("div");
 dock.className = "contact-dock";
 dock.innerHTML =
  '<div class="contact-options" id="contact-options" role="group" aria-label="Canais de contato">'+
  '<a class="social-action social-action-wa" href="'+wa+'">WhatsApp<span class="social-action-icon">'+whatsappIcon+'</span></a>'+
  '<a class="social-action social-action-instagram" href="'+instagramUrl+'" target="_blank" rel="noopener noreferrer">Instagram<span class="social-action-icon">'+instagramIcon+'</span></a></div>'+
  '<button class="fab" type="button" aria-controls="contact-options" aria-expanded="false" aria-label="Abrir canais diretos">'+
  '<span class="fab-wa" aria-hidden="true">'+whatsappIcon+'</span><span class="fab-ig" aria-hidden="true">'+instagramIcon+'</span><span class="fab-x" aria-hidden="true">×</span></button>';
 document.body.appendChild(dock);

 var fab = $(".fab",dock);
 var setDock = function(open){
  dock.classList.toggle("is-open",open);
  fab.setAttribute("aria-expanded",String(open));
  fab.setAttribute("aria-label",open ? "Fechar canais diretos" : "Abrir canais diretos");
 };
 fab.addEventListener("click",function(){ setDock(!dock.classList.contains("is-open")); });
 document.addEventListener("click",function(e){ if(!dock.contains(e.target) || e.target.closest("a")) setDock(false); });
 document.addEventListener("keydown",function(e){
  if(e.key === "Escape" && dock.classList.contains("is-open")){ setDock(false); fab.focus(); }
 });
 if(!reduceMotion) window.setInterval(function(){ dock.classList.toggle("is-instagram"); },5000);
}

$$("[data-wa]").forEach(function(a){ a.href = wa; });

/* ---------- revelar ao rolar ---------- */
var reveals = $$(".reveal");
if("IntersectionObserver" in window && !reduceMotion){
 var io = new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(entry.isIntersecting){ entry.target.classList.add("in"); io.unobserve(entry.target); }
  });
 /* a margem de cima inclui o que ficou para trás em uma rolagem rápida */
 },{rootMargin:"100000px 0px 10% 0px",threshold:0});
 reveals.forEach(function(el){ io.observe(el); });
}else{
 reveals.forEach(function(el){ el.classList.add("in"); });
}

/* ---------- frase com leitura guiada ---------- */
var statement = $("[data-statement]");
var statementWords = [];
if(statement){
 statement.innerHTML = statement.textContent.trim().split(/\s+/).map(function(w){ return '<span class="w">'+w+'</span>'; }).join(" ");
 statementWords = $$(".w",statement);
}

/* ---------- tudo que depende da rolagem ---------- */
var progress = document.createElement("div");
progress.className = "scroll-progress";
progress.setAttribute("aria-hidden","true");
progress.innerHTML = "<span></span>";
document.body.prepend(progress);

var steps = $(".steps");
var stepItems = steps ? $$(".step",steps) : [];
var tilt = $(".tilt");
var contactSection = $("#contato");
var scheduled = false;

function paint(){
 scheduled = false;
 var vh = window.innerHeight;
 var y = window.scrollY;
 var max = root.scrollHeight-vh;
 progress.firstChild.style.transform = "scaleX("+(max > 0 ? clamp(y/max,0,1) : 0)+")";

 if(header){
  header.classList.toggle("scrolled",y > 14);
  if(onHome){
   var current = "";
   links.forEach(function(l){
    var s = document.getElementById(l[1]);
    if(!s) return;
    var r = s.getBoundingClientRect();
    if(r.top <= vh*.4 && r.bottom > vh*.4) current = l[1];
   });
   setActive(current);
  }
 }

 if(statementWords.length){
  var rect = statement.getBoundingClientRect();
  var amount = reduceMotion ? 1 : clamp((vh*.88-rect.top)/(rect.height+vh*.34),0,1);
  var lit = Math.round(amount*statementWords.length);
  statementWords.forEach(function(w,i){ w.classList.toggle("lit",i < lit); });
 }

 if(steps){
  var box = steps.getBoundingClientRect();
  var vertical = window.innerWidth <= 860;
  var p = vertical ? (vh*.62-box.top)/box.height : (vh*.88-box.top)/(vh*.5);
  p = reduceMotion ? 1 : clamp(p,0,1);
  steps.style.setProperty("--p",p.toFixed(3));
  stepItems.forEach(function(step,i){
   var at = vertical ? (step.offsetTop+34)/box.height : i/stepItems.length+.02;
   step.classList.toggle("on",p >= at);
  });
 }

 /* o mockup "endireita" conforme a página rola */
 if(tilt && !reduceMotion && y < vh*1.3){
  tilt.style.setProperty("--sr",(7-clamp(y/(vh*.6),0,1)*7).toFixed(2)+"deg");
 }

 /* no celular o botão flutuante sai da frente do formulário */
 if(dock && contactSection){
  var c = contactSection.getBoundingClientRect();
  dock.classList.toggle("away",window.innerWidth <= 640 && c.top < vh*.55 && c.bottom > vh*.4);
 }
}
function requestPaint(){
 if(!scheduled){ scheduled = true; requestAnimationFrame(paint); }
}
window.addEventListener("scroll",requestPaint,{passive:true});
window.addEventListener("resize",requestPaint);
paint();

/* ---------- vitrine do topo ---------- */
var showcase = $(".showcase");
if(showcase){
 var buttons = $$(".picker button",showcase);
 var sets = $$(".screens",showcase).map(function(s){ return $$("img",s); });
 var url = $(".url",showcase);
 var showLink = $("#show-link");
 var picker = $(".picker",showcase);
 var index = 0, timer = 0, visible = true, hold = false;
 var DURATION = 4800;
 showcase.style.setProperty("--dur",DURATION+"ms");

 var show = function(next){
  var previous = index;
  index = (next+buttons.length)%buttons.length;
  if(previous === index) return;
  sets.forEach(function(images){
   images.forEach(function(img,i){
    img.loading = "eager";
    img.classList.toggle("prev",i === previous);
    img.classList.toggle("on",i === index);
   });
  });
  buttons.forEach(function(b,i){ b.setAttribute("aria-pressed",String(i === index)); });
  var b = buttons[index];
  url.textContent = b.dataset.url+" · demonstração";
  showLink.href = "exemplos/"+b.dataset.slug+"/index.html";
  $("#hero").style.setProperty("--accent",b.dataset.accent);
  showcase.style.setProperty("--accent",b.dataset.accent);
  if(picker.scrollWidth > picker.clientWidth){
   picker.scrollTo({left:b.offsetLeft-picker.offsetLeft-picker.clientWidth/2+b.offsetWidth/2,behavior:"smooth"});
  }
 };
 var schedule = function(){
  clearTimeout(timer);
  var playing = !reduceMotion && visible && !hold && !document.hidden;
  showcase.classList.remove("playing");
  if(!playing) return;
  void showcase.offsetWidth; /* reinicia a barra de progresso */
  showcase.classList.add("playing");
  timer = setTimeout(function(){ show(index+1); schedule(); },DURATION);
 };
 $("#hero").style.setProperty("--accent",buttons[0].dataset.accent);
 showcase.style.setProperty("--accent",buttons[0].dataset.accent);
 buttons.forEach(function(b,i){ b.addEventListener("click",function(){ show(i); schedule(); }); });
 var devices = $(".devices",showcase);
 devices.addEventListener("click",function(){ window.location.href = showLink.getAttribute("href"); });
 devices.style.cursor = "pointer";
 if(finePointer){
  devices.addEventListener("pointerenter",function(){ hold = true; schedule(); });
  devices.addEventListener("pointerleave",function(){
   hold = false; schedule();
   tilt.style.removeProperty("--rx"); tilt.style.removeProperty("--ry");
  });
  if(!reduceMotion) devices.addEventListener("pointermove",function(e){
   var r = devices.getBoundingClientRect();
   tilt.style.setProperty("--rx",(((e.clientX-r.left)/r.width-.5)*14).toFixed(2)+"deg");
   tilt.style.setProperty("--ry",(((e.clientY-r.top)/r.height-.5)*-9).toFixed(2)+"deg");
  });
 }
 document.addEventListener("visibilitychange",schedule);
 if("IntersectionObserver" in window){
  new IntersectionObserver(function(entries){ visible = entries[0].isIntersecting; schedule(); },{threshold:.15}).observe(showcase);
 }
 schedule();
}

/* ---------- cartões com luz no cursor ---------- */
if(finePointer){
 $$(".spot").forEach(function(card){
  card.addEventListener("pointermove",function(e){
   var r = card.getBoundingClientRect();
   card.style.setProperty("--mx",(e.clientX-r.left)+"px");
   card.style.setProperty("--my",(e.clientY-r.top)+"px");
  });
 });
}

/* ---------- antes e depois ---------- */
var cx = $(".cx");
var range = $("#cmp-range");
if(cx && range){
 var cxButtons = $$("[data-cx]");
 var value = 50, anim = 0, dragging = false;
 var setCompare = function(v){
  value = clamp(v,0,100);
  cx.style.setProperty("--pos",value+"%");
  range.value = String(Math.round(value));
  cxButtons.forEach(function(b){ b.setAttribute("aria-pressed",String(Math.abs(value-Number(b.dataset.cx)) < 1)); });
 };
 var stop = function(){ cancelAnimationFrame(anim); };
 var glideTo = function(points,duration){
  stop();
  if(reduceMotion){ setCompare(points[points.length-1]); return; }
  var from = value, i = 0, start = null;
  var frame = function(t){
   if(start === null) start = t;
   var k = clamp((t-start)/duration,0,1);
   var e = k < .5 ? 4*k*k*k : 1-Math.pow(-2*k+2,3)/2;
   setCompare(from+(points[i]-from)*e);
   if(k < 1){ anim = requestAnimationFrame(frame); return; }
   from = points[i++]; start = null;
   if(i < points.length) anim = requestAnimationFrame(frame);
  };
  anim = requestAnimationFrame(frame);
 };
 var fromPointer = function(e){
  var r = cx.getBoundingClientRect();
  if(r.width) setCompare((e.clientX-r.left)/r.width*100);
 };
 /* no toque, só assume o arrasto quando o gesto é horizontal (não atrapalha a rolagem) */
 var startX = 0, startY = 0;
 cx.addEventListener("pointerdown",function(e){
  if(e.button) return;
  stop();
  startX = e.clientX; startY = e.clientY;
  dragging = e.pointerType !== "touch";
  cx.setPointerCapture(e.pointerId);
  if(dragging) fromPointer(e);
 });
 cx.addEventListener("pointermove",function(e){
  if(!cx.hasPointerCapture(e.pointerId)) return;
  var dx = Math.abs(e.clientX-startX), dy = Math.abs(e.clientY-startY);
  if(!dragging && dx > 8 && dx > dy) dragging = true;
  if(dragging) fromPointer(e);
 });
 cx.addEventListener("pointerup",function(e){
  if(!dragging && Math.abs(e.clientX-startX) < 8 && Math.abs(e.clientY-startY) < 8) fromPointer(e);
  dragging = false;
 });
 ["pointercancel","lostpointercapture"].forEach(function(n){ cx.addEventListener(n,function(){ dragging = false; }); });
 range.addEventListener("input",function(){ stop(); setCompare(Number(range.value)); });
 cxButtons.forEach(function(b){ b.addEventListener("click",function(){ glideTo([Number(b.dataset.cx)],800); }); });
 setCompare(50);
 if("IntersectionObserver" in window && !reduceMotion){
  var demo = new IntersectionObserver(function(entries){
   if(!entries[0].isIntersecting) return;
   demo.disconnect();
   if(!dragging) glideTo([88,10,50],1100);
  },{threshold:.55});
  demo.observe(cx);
 }
}

/* ---------- perguntas com abertura suave ---------- */
$$(".faq details").forEach(function(details){
 var summary = $("summary",details);
 var running = null;
 summary.addEventListener("click",function(e){
  e.preventDefault();
  var opening = !details.classList.contains("expanded");
  var from = details.offsetHeight;
  if(running) running.cancel();
  details.classList.toggle("expanded",opening);
  if(opening) details.open = true;
  if(reduceMotion || !details.animate){ details.open = opening; return; }
  var border = details.offsetHeight-details.clientHeight;
  var to = opening ? details.scrollHeight+border : summary.offsetHeight+border;
  running = details.animate({height:[from+"px",to+"px"]},{duration:380,easing:"cubic-bezier(.2,.8,.2,1)"});
  running.onfinish = function(){ running = null; details.open = opening; };
 });
});

/* ---------- formulário de orçamento ---------- */
var form = $("#contact-form");
if(form){
 form.addEventListener("submit",function(e){
  e.preventDefault();
  var d = Object.fromEntries(new FormData(form));
  var errors = {};
  var status = $("#form-status");
  if(!d.nome || d.nome.trim().length < 2) errors.nome = "Informe seu nome.";
  if(!d.projeto) errors.projeto = "Selecione o tipo de projeto.";
  if(d.descricao && d.descricao.trim().length > 0 && d.descricao.trim().length < 10){
   errors.descricao = "Escreva pelo menos 10 caracteres ou deixe a mensagem em branco.";
  }
  if(!d.consent) errors.consent = "É necessário concordar antes de continuar.";
  $$(".err",form).forEach(function(el){ el.textContent = ""; });
  Object.keys(errors).forEach(function(key){
   var el = document.getElementById(key+"-err");
   if(el) el.textContent = errors[key];
  });
  status.textContent = "";
  if(Object.keys(errors).length || d.website) return;
  var company = d.empresa && d.empresa.trim() ? d.empresa.trim() : "não informada";
  var message = "Olá! Meu nome é "+d.nome.trim()+", da empresa "+company+". Tenho interesse em um projeto do tipo "+d.projeto+".";
  if(d.descricao && d.descricao.trim()) message += " Mensagem: "+d.descricao.trim();
  status.textContent = "Abrindo o WhatsApp com sua mensagem…";
  window.location.href = buildWhatsAppUrl(message);
 });
}

/* ---------- proteção da página de obrigado ---------- */
if(document.body.hasAttribute("data-guard")){
 var sent = false;
 try{
  sent = sessionStorage.getItem("pegasus-sent") === "1";
  sessionStorage.removeItem("pegasus-sent");
 }catch(e){}
 if(!sent) location.replace("index.html");
 else document.body.hidden = false;
}
})();
