(function(){
  const header=document.querySelector(".top");
  const menuButton=header?.querySelector(".menu-toggle");
  const nav=header?.querySelector(".nav");
  function closeMenu(){
    header?.classList.remove("menu-open");
    menuButton?.setAttribute("aria-expanded","false");
    menuButton?.setAttribute("aria-label","Abrir menu");
  }
  if(header&&menuButton&&nav){
    menuButton.addEventListener("click",()=>{
      const open=menuButton.getAttribute("aria-expanded")!=="true";
      header.classList.toggle("menu-open",open);
      menuButton.setAttribute("aria-expanded",String(open));
      menuButton.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
    });
    nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
    addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
    addEventListener("resize",()=>{if(innerWidth>900)closeMenu();},{passive:true});
  }

  const hero=document.querySelector(".hero");
  const stage=hero?.querySelector(".stage");
  const scene=hero?.querySelector(".product-scene");
  const copy=hero?.querySelector(".hero-copy");
  if(!hero||!stage||!scene)return;

  const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
  const pieces=[
    {selector:".piece-top",from:.227,to:.125,start:0,angle:-3,driftX:-5},
    {selector:".piece-tomato",from:.441,to:.309,start:.07,angle:1.5,driftX:6},
    {selector:".piece-cheese",from:.572,to:.463,start:.14,angle:-1.5,driftX:-4},
    {selector:".piece-patty",from:.639,to:.599,start:.21,angle:1.5,driftX:4},
    {selector:".piece-lettuce",from:.72,to:.745,start:.28,angle:-2,driftX:-6},
    {selector:".piece-bottom",from:.88,to:.908,start:.35,angle:2,driftX:5}
  ].map(part=>({...part,element:scene.querySelector(part.selector)})).filter(part=>part.element);
  const cheeseTip=scene.querySelector(".piece-cheese-tip");
  const notes=[...scene.querySelectorAll(".ingredient-note")];
  let frame=0;
  let lastFrameTime=0;
  const initialHeroRect=hero.getBoundingClientRect();
  let scrollOrigin=window.scrollY+Math.max(0,initialHeroRect.top);
  let timelineDistance=Math.max(1,initialHeroRect.top<0?initialHeroRect.bottom-window.innerHeight:hero.offsetHeight-window.innerHeight);
  let displayedProgress=0;

  function updateScene(timestamp=performance.now()){
    frame=0;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const distance=timelineDistance;
    const targetProgress=clamp((window.scrollY-scrollOrigin)/distance);
    if(displayedProgress===null) displayedProgress=reduced?1:targetProgress;
    else if(reduced) displayedProgress=1;
    else {
      const delta=lastFrameTime?Math.min(64,Math.max(0,timestamp-lastFrameTime)):16.7;
      const smoothing=1-Math.exp(-delta/125);
      displayedProgress+=(targetProgress-displayedProgress)*smoothing;
    }
    lastFrameTime=timestamp;
    const progress=displayedProgress;
    const opening=clamp((progress-.02)/.58);
    const openingEase=opening*opening*(3-2*opening);
    const moving=clamp((progress-.62)/.34);
    const moveEase=moving*moving*(3-2*moving);
    const copyProgress=innerWidth<=900?clamp((moving-.6)/.35):clamp((moving-.15)/.65);
    const copyEase=copyProgress*copyProgress*(3-2*copyProgress);
    const mobile=innerWidth<=900;
    const sceneWidth=Math.min(740,innerWidth*(mobile?0.84:0.72));
    let endScale=0.62;
    const margin=Math.min(190,Math.max(110,innerWidth*0.12));
    let targetX=Math.max(0,innerWidth/2-margin-sceneWidth*endScale/2);
    let targetY=-innerHeight*0.15;
    if(mobile&&copy){
      /* No celular o lanche ocupa só o espaço livre acima do texto, sem sobrepor. */
      const room=Math.max(120,copy.offsetTop-16);
      const burgerHeight=Math.min(scene.clientHeight,scene.clientWidth*1.5)||1;
      endScale=Math.min(0.7,room/burgerHeight);
      targetX=0;
      targetY=8+room/2-scene.offsetParent.clientHeight/2;
    }

    scene.style.setProperty("--scene-x",(targetX*moveEase).toFixed(1)+"px");
    scene.style.setProperty("--scene-y",(targetY*moveEase).toFixed(1)+"px");
    const sceneScale=1-(1-endScale)*moveEase;
    scene.style.setProperty("--scene-scale",sceneScale.toFixed(3));
    scene.style.setProperty("--notes-opacity",openingEase.toFixed(3));
    scene.style.setProperty("--notes-scale",(1/sceneScale).toFixed(3));
        scene.style.setProperty("--stage-glow",(0.55+0.2*openingEase).toFixed(3));
    hero.style.setProperty("--copy-opacity",copyEase.toFixed(3));
    hero.style.setProperty("--copy-y",((1-copyEase)*22).toFixed(1)+"px");
    hero.style.setProperty("--hint-opacity",(1-openingEase).toFixed(3));

    const sceneBoxWidth=scene.clientWidth; const sceneBoxHeight=scene.clientHeight; const openHeight=Math.min(sceneBoxHeight,sceneBoxWidth*1.5); const openTop=(sceneBoxHeight-openHeight)/2; const closedHeight=openHeight*0.524; const closedTop=(sceneBoxHeight-closedHeight)/2;

    const imgW=openHeight*(768/1152);
    scene.style.setProperty("--closed-w",(imgW*1.18).toFixed(1)+"px");
    scene.style.setProperty("--closed-opacity",(1-clamp((opening-.03)/.07)).toFixed(3));
    const pieceOpacity=opening>0?clamp(opening/.05):0;
    notes.forEach((note,index)=>{
      const part=pieces[index]; if(!part)return;
      const dy=openTop+openHeight*part.to-sceneBoxHeight/2;
      const off=imgW*.44*sceneScale+(mobile?8:22);
      note.style.top=(sceneBoxHeight/2+dy*sceneScale).toFixed(1)+"px";
      if(index%2===0){note.style.left="auto";note.style.right=(sceneBoxWidth/2+off).toFixed(1)+"px";}
      else{note.style.right="auto";note.style.left=(sceneBoxWidth/2+off).toFixed(1)+"px";}
    });
    const clips=[
      {top:0,bottom:.253},
      {top:.253,bottom:.391},
      {top:.391,bottom:.525},
      {top:.51,bottom:.673},
      {top:.673,bottom:.817},
      {top:.817,bottom:.995}
    ];

    pieces.forEach((part,index)=>{
      const clip=clips[index];
      part.element.style.opacity=pieceOpacity.toFixed(3);
      const clipTop=openTop+openHeight*clip.top;
      const clipBottom=sceneBoxHeight-(openTop+openHeight*clip.bottom);
      part.element.style.clipPath="inset("+clipTop.toFixed(1)+"px 0 "+clipBottom.toFixed(1)+"px 0)";
      const openCenter=openTop+openHeight*part.to;
      const closedCenter=closedTop+closedHeight*(part.from+(part.closeShift||0));
      const closedOffset=closedCenter-openCenter;
      const local=clamp((opening-part.start)/(1-part.start));
      const eased=local*local*local*(local*(local*6-15)+10);
      // Mantém o eixo original da carne ao incluir os pixels do topo no recorte.
      const clipCenter=part.selector===".piece-patty"?openTop+openHeight*part.to:(clipTop+sceneBoxHeight-clipBottom)/2;
      part.element.style.setProperty("--piece-origin-y",clipCenter.toFixed(1)+"px");
      part.element.style.setProperty("--piece-y",(closedOffset*(1-eased)).toFixed(1)+"px");
      part.element.style.setProperty("--piece-x",(part.driftX*eased).toFixed(1)+"px");
      part.element.style.setProperty("--piece-rotation",(part.angle*eased).toFixed(2)+"deg");
      if(index===2&&cheeseTip){
        const tipTop=openTop+openHeight*clip.bottom;
        const tipBottom=sceneBoxHeight-(openTop+openHeight*.55);
        cheeseTip.style.opacity=part.element.style.opacity;
        cheeseTip.style.clipPath="inset("+tipTop.toFixed(1)+"px 0 "+tipBottom.toFixed(1)+"px 0)";
        ["--piece-origin-y","--piece-y","--piece-x","--piece-rotation"].forEach(property=>{
          cheeseTip.style.setProperty(property,part.element.style.getPropertyValue(property));
        });
      }
    });

    if(!reduced&&Math.abs(targetProgress-progress)>.001) frame=requestAnimationFrame(updateScene);
    if(copy){
      const hidden=copyProgress<.96;
      copy.inert=hidden;
      copy.setAttribute("aria-hidden",String(hidden));
      copy.style.pointerEvents=hidden?"none":"auto";
    }
    stage.setAttribute("aria-label",progress<.02?"Hambúrguer fechado. Role para revelar as camadas.":moving<1?"As partes do hambúrguer estão se separando e indo para o canto.":"Hambúrguer aberto no canto da tela.");
  }

  function resetTimeline(){
    const rect=hero.getBoundingClientRect();
    scrollOrigin=window.scrollY+Math.max(0,rect.top);
    timelineDistance=Math.max(1,rect.top<0?rect.bottom-window.innerHeight:hero.offsetHeight-window.innerHeight);
    displayedProgress=0;
    lastFrameTime=performance.now();
    updateScene();
  }
  addEventListener("pageshow",resetTimeline);

  function requestUpdate(){
    if(!frame)frame=requestAnimationFrame(updateScene);
  }
  addEventListener("scroll",requestUpdate,{passive:true});
  addEventListener("resize",resetTimeline,{passive:true});
  updateScene();
})();

// Em uma página de portfólio, os pedidos são apenas demonstrativos.
document.querySelectorAll('[data-demo-contact]').forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault();
    var feedback = document.getElementById('demo-feedback');
    if (!feedback) return;
    feedback.textContent = 'Demonstração: este botão representa um pedido pelo WhatsApp. Nenhum pedido foi enviado.';
    feedback.focus();
  });
});
