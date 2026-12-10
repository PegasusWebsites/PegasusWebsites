
(function(){
"use strict";

var S = window.SITE || {};
var root = document.documentElement;
var whatsappPhone = String(S.whatsapp || "").replace(/\D/g, "");

var hasWhatsApp = whatsappPhone.length >= 10 && whatsappPhone.length <= 15;

function buildWhatsAppUrl(message){
 var base = hasWhatsApp
  ? "https://wa.me/" + whatsappPhone
  : "https://wa.me/";

 return base + "?text=" + encodeURIComponent(
  message || S.message || "Olá! Conheci a Pegasus Websites pelo site e gostaria de solicitar um orçamento."
 );
}

var wa = buildWhatsAppUrl(S.message);
var instagramUrl = S.instagram || "https://www.instagram.com/pegasuswebsites.br/";

var saved;
try{
 saved = localStorage.getItem("theme");
}catch(e){}

var dark = saved ? saved === "dark" : root.dataset.theme === "dark";

function applyTheme(){
 root.dataset.theme = dark ? "dark" : "light";

 var button = document.getElementById("theme");

 if(button){
  button.textContent = dark ? "☀" : "☾";
  button.setAttribute(
   "aria-label",
   dark ? "Ativar modo claro" : "Ativar modo escuro"
  );
 }
}

function makeLogo(){
 return '<a class="logo" href="index.html" aria-label="Pegasus Websites, início"><picture><source srcset="logo.webp" type="image/webp"><img src="logo.png" alt="Pegasus Websites" width="130" height="130" decoding="async" fetchpriority="high"></picture></a>';
}

function makeFooterMark(){
 return '<a class="footer-mark" href="index.html" aria-label="Pegasus Websites, início"><picture><source srcset="logo1.webp" type="image/webp"><img src="logo1.png" alt="" width="52" height="52" loading="lazy" decoding="async"></picture></a>';
}

var links = [
 ["Benefícios","index.html#beneficios"],
 ["Serviços","index.html#servico"],
 ["Projetos","index.html#portfolio"],
 ["Processo","index.html#processo"],
 ["Perguntas","index.html#faq"]
];

var header = document.getElementById("site-header");

if(header){
 header.className = "top";

 header.innerHTML =
  '<div class="wrap bar">'+
  makeLogo()+
  '<nav class="nav" aria-label="Navegação principal">'+
  links.map(function(x){
   return '<a href="'+x[1]+'">'+x[0]+'</a>';
  }).join("")+
  '</nav>'+
  '<div class="tools">'+
  '<button class="ico" id="theme" type="button"></button>'+
  '<a class="btn btn-p header-quote" href="index.html#contato">Solicitar orçamento <span aria-hidden="true">↗</span></a>'+
  '<button class="ico menu" id="menu" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Abrir menu">☰</button>'+
  '</div></div>'+
  '<nav class="mnav" id="mnav" aria-label="Navegação mobile">'+
  links.map(function(x){
   return '<a class="l" href="'+x[1]+'">'+x[0]+'</a>';
  }).join("")+
  '<a class="btn btn-p" href="index.html#contato">Solicitar orçamento ↗</a></nav>';

 applyTheme();

 document.getElementById("theme").addEventListener("click",function(){
  dark = !dark;

  try{
   localStorage.setItem("theme",dark ? "dark" : "light");
  }catch(e){}

  applyTheme();
 });

 var menu = document.getElementById("menu");
 var mobile = document.getElementById("mnav");

 menu.addEventListener("click",function(){
  var open = mobile.classList.toggle("open");

  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open ? "Fechar menu" : "Abrir menu");
  menu.textContent = open ? "×" : "☰";
 });

 mobile.addEventListener("click",function(e){
  if(e.target.closest("a")){
   mobile.classList.remove("open");
   menu.setAttribute("aria-expanded","false");
   menu.setAttribute("aria-label","Abrir menu");
   menu.textContent = "☰";
  }
 });

 document.addEventListener("keydown",function(e){
  if(e.key === "Escape"){
   mobile.classList.remove("open");
   menu.setAttribute("aria-expanded","false");
   menu.textContent = "☰";
  }
 });
}

var whatsappIcon = '<svg class="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.173.198-.297.297-.495.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.711.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.36-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.453 4.438-9.89 9.894-9.89 2.645.001 5.13 1.032 6.988 2.89a9.825 9.825 0 012.893 6.994c-.003 5.452-4.44 9.89-9.893 9.89m8.413-18.304A11.815 11.815 0 0012.044.005C5.487.005.154 5.337.152 11.894c0 2.105.55 4.17 1.594 5.98L0 24l6.28-1.647a11.9 11.9 0 005.707 1.45h.005c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.51-8.42z"></path></svg>';

var instagramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1" class="instagram-dot"></circle></svg>';

var footer = document.getElementById("site-footer");

if(footer){
 footer.className = "foot";

 footer.innerHTML =
  '<div class="wrap footer-wrap">'+
  '<div class="footer-main">'+
  '<div class="footer-brand">'+
  makeFooterMark()+
  '<p>Dê asas ao seu negócio. Landing pages feitas para apresentar sua marca com clareza.</p>'+
  '</div>'+
  '<nav class="footer-nav" aria-label="Navegação no rodapé">'+
  '<h2>Navegação</h2><ul>'+
  links.map(function(x){
   return '<li><a href="'+x[1]+'">'+x[0]+'</a></li>';
  }).join("")+
  '<li><a href="index.html#contato">Contato e orçamento</a></li>'+
  '<li><a href="privacidade.html">Privacidade</a></li>'+
  '</ul></nav></div>'+
  '<div class="footer-bottom">'+
  '<span>© '+new Date().getFullYear()+' Pegasus Websites. Todos os direitos reservados.</span>'+
  '<a href="privacidade.html">Política de privacidade</a>'+
  '</div></div>';

 var dock = document.createElement("div");
 dock.className = "contact-dock";

 var options = document.createElement("div");
 options.className = "contact-options";
 options.id = "contact-options";

 options.setAttribute("role","group");
 options.setAttribute("aria-label","Canais de contato");
 options.setAttribute("aria-hidden","true");

 options.innerHTML =
  '<a class="social-action social-action-wa" href="'+wa+'" aria-label="Abrir WhatsApp" tabindex="-1">'+
  '<span class="social-action-icon">'+whatsappIcon+'</span>'+
  '<span class="social-action-label">WhatsApp</span></a>'+
  '<a class="social-action social-action-instagram" href="'+instagramUrl+'" target="_blank" rel="noopener noreferrer" aria-label="Abrir Instagram da Pegasus" tabindex="-1">'+
  '<span class="social-action-icon">'+instagramIcon+'</span>'+
  '<span class="social-action-label">Instagram</span></a>';

 var floatingContact = document.createElement("button");

 floatingContact.className = "fab";
 floatingContact.type = "button";

 floatingContact.setAttribute("aria-controls","contact-options");
 floatingContact.setAttribute("aria-expanded","false");
 floatingContact.setAttribute("aria-label","Abrir canais diretos");
 floatingContact.setAttribute("title","Abrir canais diretos");

 var launcherIcon = document.createElement("span");
 launcherIcon.className = "fab-icon";

 launcherIcon.innerHTML =
  '<span class="fab-icon-wa" aria-hidden="true">'+whatsappIcon+'</span>'+
  '<span class="fab-icon-instagram" aria-hidden="true">'+instagramIcon+'</span>'+
  '<span class="fab-icon-close" aria-hidden="true">×</span>';

 floatingContact.appendChild(launcherIcon);
 dock.appendChild(options);
 dock.appendChild(floatingContact);
 document.body.appendChild(dock);

 var showInstagram = false;
 var isOpen = false;
 var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

 function setContactMenu(open){
  isOpen = open;

  dock.classList.toggle("is-open",isOpen);

  floatingContact.setAttribute("aria-expanded",String(isOpen));
  floatingContact.setAttribute("aria-label",isOpen ? "Fechar canais diretos" : "Abrir canais diretos");
  floatingContact.setAttribute("title",isOpen ? "Fechar canais diretos" : "Abrir canais diretos");

  options.setAttribute("aria-hidden",String(!isOpen));

  options.querySelectorAll("a").forEach(function(link){
   link.tabIndex = isOpen ? 0 : -1;
  });
 }

 floatingContact.addEventListener("click",function(event){
  setContactMenu(!isOpen);

  if(isOpen && event.detail === 0){
   options.querySelector("a").focus();
  }
 });

 options.addEventListener("click",function(event){
  if(event.target.closest("a")){
   setContactMenu(false);
  }
 });

 document.addEventListener("click",function(event){
  if(isOpen && !dock.contains(event.target)){
   setContactMenu(false);
  }
 });

 document.addEventListener("keydown",function(event){
  if(event.key === "Escape" && isOpen){
   setContactMenu(false);
   floatingContact.focus();
  }
 });

 window.setInterval(function(){
  if(isOpen) return;

  showInstagram = !showInstagram;

  dock.classList.toggle("is-instagram",showInstagram);
  launcherIcon.classList.remove("icon-enter");

  if(!reduceMotion){
   void launcherIcon.offsetWidth;
   launcherIcon.classList.add("icon-enter");
  }
 },5000);
}

document.querySelectorAll("[data-wa]").forEach(function(a){
 a.href = wa;
});

var progress = document.createElement("div");

progress.className = "scroll-progress";
progress.setAttribute("aria-hidden","true");
progress.innerHTML = "<span></span>";

document.body.prepend(progress);

var progressBar = progress.firstElementChild;
var scheduled = false;

function paintScroll(){
 scheduled = false;

 var max = document.documentElement.scrollHeight - window.innerHeight;
 var amount = max > 0 ? Math.min(1,Math.max(0,window.scrollY/max)) : 0;

 progressBar.style.transform = "scaleX("+amount+")";

 if(header){
  header.classList.toggle("scrolled",window.scrollY > 14);
 }
}

function requestPaint(){
 if(!scheduled){
  scheduled = true;
  requestAnimationFrame(paintScroll);
 }
}

window.addEventListener("scroll",requestPaint,{passive:true});
window.addEventListener("resize",requestPaint);

paintScroll();

var reveal = document.querySelectorAll(".reveal,.rv");

if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){

 var observer = new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(entry.isIntersecting){
    entry.target.classList.add("in");
    observer.unobserve(entry.target);
   }
  });
 },{
  rootMargin:"0px 0px -45px 0px",
  threshold:.08
 });

 reveal.forEach(function(el){
  observer.observe(el);
 });

}else{
 reveal.forEach(function(el){
  el.classList.add("in");
 });
}

var visual = document.querySelector(".hero-visual");

if(visual && matchMedia("(hover:hover) and (prefers-reduced-motion: no-preference)").matches){

 var desktop = visual.querySelector(".desktop-preview");
 var phonePreview = visual.querySelector(".mobile-preview");

 visual.addEventListener("pointermove",function(e){

  var r = visual.getBoundingClientRect();

  var x = Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5));
  var y = Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5));

  visual.style.setProperty("--px",(x*5)+"px");
  visual.style.setProperty("--py",(y*4)+"px");

  if(desktop){
   desktop.style.setProperty("--desktop-x",(x*3)+"px");
   desktop.style.setProperty("--desktop-y",(y*2)+"px");
  }

  if(phonePreview){
   phonePreview.style.setProperty("--phone-x",(x*8)+"px");
   phonePreview.style.setProperty("--phone-y",(y*6)+"px");
  }
 });

 function resetHeroParallax(){

  visual.style.setProperty("--px","0px");
  visual.style.setProperty("--py","0px");

  if(desktop){
   desktop.style.setProperty("--desktop-x","0px");
   desktop.style.setProperty("--desktop-y","0px");
  }

  if(phonePreview){
   phonePreview.style.setProperty("--phone-x","0px");
   phonePreview.style.setProperty("--phone-y","0px");
  }
 }

 visual.addEventListener("pointerleave",resetHeroParallax);
}

var range = document.getElementById("cmp-range");
var compareVisual = document.querySelector(".compare-visual");
var before = document.querySelector(".compare-before");
var line = document.querySelector(".compare-line");

if(range && compareVisual && before && line){

 function setCompare(value){
  value = Math.max(0,Math.min(100,Number(value)));

  before.style.setProperty("--compare-clip",(100-value)+"%");
  line.style.left = value+"%";
 }

 function setFromPointer(event){

  var rect = compareVisual.getBoundingClientRect();

  if(!rect.width) return;

  var value = Math.max(
   0,
   Math.min(100,(event.clientX-rect.left)/rect.width*100)
  );

  range.value = String(Math.round(value));

  setCompare(value);
 }

 var dragging = false;

 range.addEventListener("input",function(){
  setCompare(range.value);
 });

 compareVisual.addEventListener("pointerdown",function(event){

  if(event.button !== undefined && event.button !== 0) return;

  event.preventDefault();

  dragging = true;

  compareVisual.classList.add("dragging");

  if(compareVisual.setPointerCapture){
   compareVisual.setPointerCapture(event.pointerId);
  }

  setFromPointer(event);
 });

 compareVisual.addEventListener("pointermove",function(event){
  if(dragging){
   setFromPointer(event);
  }
 });

 function endCompareDrag(){
  dragging = false;
  compareVisual.classList.remove("dragging");
 }

 compareVisual.addEventListener("pointerup",endCompareDrag);
 compareVisual.addEventListener("pointercancel",endCompareDrag);
 compareVisual.addEventListener("lostpointercapture",endCompareDrag);

 setCompare(range.value);
}

var glassCards = document.querySelectorAll(
 "#beneficios .benefit,.portfolio-section .project-shot.project-preview"
);

if(glassCards.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){

 glassCards.forEach(function(card){

  card.addEventListener("pointermove",function(event){

   if(event.pointerType === "touch") return;

   var rect = card.getBoundingClientRect();

   if(!rect.width || !rect.height) return;

   var x = Math.max(-.5,Math.min(.5,(event.clientX-rect.left)/rect.width-.5));
   var y = Math.max(-.5,Math.min(.5,(event.clientY-rect.top)/rect.height-.5));

   var tiltStrength = card.matches(".project-shot") ? 7 : 8;

   card.style.setProperty("--tilt-x",(y*tiltStrength).toFixed(2)+"deg");
   card.style.setProperty("--tilt-y",(-x*tiltStrength).toFixed(2)+"deg");
   card.style.setProperty("--shine-x",((x+.5)*100).toFixed(1)+"%");
   card.style.setProperty("--shine-y",((y+.5)*100).toFixed(1)+"%");
  });

  card.addEventListener("pointerleave",function(){

   card.style.setProperty("--tilt-x","0deg");
   card.style.setProperty("--tilt-y","0deg");
   card.style.setProperty("--shine-x","50%");
   card.style.setProperty("--shine-y","50%");
  });
 });
}

// ==========================================
// FORMULÁRIO DE ORÇAMENTO
// ==========================================

var form = document.getElementById("contact-form");

if(form){

 form.addEventListener("submit",function(e){

  e.preventDefault();

  var d = Object.fromEntries(new FormData(form));
  var errors = {};
  var status = document.getElementById("form-status");

  if(!d.nome || d.nome.trim().length < 2){
   errors.nome = "Informe seu nome.";
  }

  if(!d.projeto){
   errors.projeto = "Selecione o tipo de projeto.";
  }

  if(d.descricao && d.descricao.trim().length > 0 && d.descricao.trim().length < 10){
   errors.descricao = "Escreva pelo menos 10 caracteres ou deixe a mensagem em branco.";
  }

  if(!d.consent){
   errors.consent = "É necessário concordar antes de continuar.";
  }

  form.querySelectorAll(".err").forEach(function(el){
   el.textContent = "";
  });

  Object.keys(errors).forEach(function(key){

   var el = document.getElementById(key+"-err");

   if(el){
    el.textContent = errors[key];
   }
  });

  status.textContent = "";

  if(Object.keys(errors).length || d.website){
   return;
  }

  var company = d.empresa && d.empresa.trim()
   ? d.empresa.trim()
   : "não informada";

  var message =
   "Olá! Meu nome é "+
   d.nome.trim()+
   ", da empresa "+
   company+
   ". Tenho interesse em um projeto do tipo "+
   d.projeto+
   ".";

  if(d.descricao && d.descricao.trim()){
   message += " Mensagem: "+d.descricao.trim();
  }

  status.textContent = "Abrindo o WhatsApp com sua mensagem…";

  window.location.href = buildWhatsAppUrl(message);
 });
}

// ==========================================
// PROTEÇÃO DA PÁGINA DE OBRIGADO
// ==========================================

if(document.body.hasAttribute("data-guard")){

 var sent = false;

 try{
  sent = sessionStorage.getItem("pegasus-sent") === "1";
  sessionStorage.removeItem("pegasus-sent");
 }catch(e){}

 if(!sent){
  location.replace("index.html");
 }else{
  document.body.hidden = false;
 }
}

})();
