import { SEGMENTS, escapeHTML, icon, emptyState, statusClass, whatsappUrl, httpURL } from "./utils.js";
import { GEOAPIFY_API_KEY } from "../prospecting-config.js";
import { reserveMapApiSlot } from "./db.js";

// Use the previously tested Private.coffee instance first, then public fallbacks sequentially.
const OVERPASS_ENDPOINTS=[
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter"
];
const OVERPASS_ENDPOINT_TIMEOUT=8000;
const NOMINATIM="https://nominatim.openstreetmap.org/search";
const TTL=1000*60*20;
const GEOCODE_TTL=1000*60*60*24;
const lastRequestAt=new Map();
async function pace(service,minimumMs,signal){const remaining=Math.max(0,minimumMs-(Date.now()-(lastRequestAt.get(service)||0)));if(remaining){await new Promise((resolve,reject)=>{const timer=setTimeout(resolve,remaining);signal?.addEventListener("abort",()=>{clearTimeout(timer);reject(new DOMException("Aborted","AbortError"));},{once:true});});}if(signal?.aborted)throw new DOMException("Aborted","AbortError");lastRequestAt.set(service,Date.now());}
const segmentTags={"Restaurante":[["amenity","restaurant|fast_food|cafe|bar"]],"Academia":[["leisure","fitness_centre|sports_centre"]],"Clínica":[["amenity","clinic|doctors"]],"Dentista":[["healthcare","dentist"],["amenity","dentist"]],"Barbearia":[["shop","hairdresser|beauty"]],"Oficina":[["shop","car_repair"]],"Imobiliária":[["office","estate_agent"]],"Loja":[["shop","*"],["amenity","marketplace"]],"Hotel":[["tourism","hotel|guest_house|motel|hostel"]],"Pet shop":[["shop","pet"]],"Prestador de serviços":[["office","company|lawyer|accountant|consulting"]],"Outro":[["amenity","*"],["shop","*"]]};
const escRegex=value=>String(value).replace(/[|\\{}()[\]^$+?.]/g,"\\$&");
const safeText=(value,max=240)=>String(value??"").slice(0,max);
const waitFor=(milliseconds,signal)=>milliseconds>0?new Promise((resolve,reject)=>{const timer=setTimeout(resolve,milliseconds);signal.addEventListener("abort",()=>{clearTimeout(timer);reject(new DOMException("Aborted","AbortError"));},{once:true});}):Promise.resolve();
function normalizeProspect(item){
  const osmId=String(item.osmId||"");
  const validId=/^(node|way|relation)\/\d+$/.test(osmId)||/^geoapify\/[A-Za-z0-9._:%-]+$/.test(osmId)||/^cnpja\/\d{14}$/.test(osmId);
  const hasCoordinates=item.lat!=null&&item.lat!==""&&item.lon!=null&&item.lon!=="";
  const rawLat=hasCoordinates?Number(item.lat):null,rawLon=hasCoordinates?Number(item.lon):null;
  if(!validId||(!hasCoordinates&&!osmId.startsWith("cnpja/"))||(hasCoordinates&&(!Number.isFinite(rawLat)||!Number.isFinite(rawLon)||Math.abs(rawLat)>90||Math.abs(rawLon)>180)))return null;
  const lat=rawLat,lon=rawLon;
  const name=safeText(item.name,180).trim();
  if(!name)return null;
  const city=safeText(item.city,100),state=safeText(item.state,100),site=safeText(item.site,500).trim();
  const mapQuery=encodeURIComponent([name,item.address,city,state].filter(Boolean).join(" "));
  return {osmId,taxId:safeText(item.taxId,20).replace(/\D/g,"").slice(0,14),name,category:safeText(item.category,120),segment:safeText(item.segment,80),address:safeText(item.address,260),city,state,phone:safeText(item.phone,80),site,lat,lon,mapQuery,digitalStatus:site?"Possui site":"Sem site cadastrado",websiteVerified:false,provider:safeText(item.provider||"OpenStreetMap",60),googleQuery:encodeURIComponent(name+" "+city+" "+state)};
}function filtersFor(segment,area) { return segmentTags[segment].map(([key,value])=>`nwr["${key}"${value==="*"?"":`~"^(${value.split("|").map(escRegex).join("|")})$"`} ]${area};`).join("\n"); }
function normalizePlace(place) {
  if(!place||!(["node","way","relation"].includes(place.osm_type))||!Number.isSafeInteger(Number(place.osm_id)))return null;
  const lat=Number(place.lat),lon=Number(place.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
  const boundingbox=Array.isArray(place.boundingbox)?place.boundingbox.slice(0,4).map(Number):[];
  return {osm_type:place.osm_type,osm_id:Number(place.osm_id),lat,lon,boundingbox:boundingbox.length===4&&boundingbox.every(Number.isFinite)?boundingbox:[],display_name:safeText(place.display_name,300)};
}
async function geocode(location,signal,reserveRateLimit) {
  const cacheKey=`pegasus-geocode:${location}`;try{const cached=JSON.parse(sessionStorage.getItem(cacheKey)||"null");if(cached&&Date.now()-cached.at<GEOCODE_TTL){const place=normalizePlace(cached.place);if(place)return place;}}catch{}
  const waitTime=await reserveRateLimit("nominatim");await waitFor(waitTime,signal);
  await pace("nominatim",1100,signal);
  const url=new URL(NOMINATIM);url.searchParams.set("q",`${location}, Brasil`);url.searchParams.set("format","jsonv2");url.searchParams.set("limit","1");url.searchParams.set("addressdetails","1");
  const response=await fetch(url,{signal,headers:{"Accept-Language":"pt-BR"}});if(!response.ok)throw new Error("Não foi possível localizar a região agora.");const list=await response.json();if(!list.length)throw new Error("Cidade ou estado não encontrado. Tente incluir a UF.");const place=normalizePlace(list[0]);if(!place)throw new Error("Não foi possível validar a localização informada.");try{sessionStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),place}));}catch{}return place;
}
function areaFor(place) { if(place.osm_type==="relation")return `(area:${Number(place.osm_id)+3600000000})`;const [south,north,west,east]=place.boundingbox.map(Number);if([south,north,west,east].every(Number.isFinite))return `(bbox:${south},${west},${north},${east})`;return `(around:20000,${place.lat},${place.lon})`; }
const geoapifyCategories={
  "Restaurante":["catering.restaurant","catering.fast_food","catering.cafe","catering.bar"],
  "Academia":["sport.fitness.fitness_centre","sport.fitness.gym","sport.sports_centre"],
  "Clínica":["healthcare.clinic_or_praxis"],
  "Dentista":["healthcare.dentist"],
  "Barbearia":["service.beauty.hairdresser"],
  "Oficina":["service.vehicle.repair"],
  "Imobiliária":["service.estate_agent"],
  "Loja":["commercial"],
  "Hotel":["accommodation.hotel"],
  "Pet shop":["commercial.pet"],
  "Prestador de serviços":["service"],
  "Outro":["commercial","service","catering","healthcare"]
};
async function searchGeoapify(place,segment,city,state,signal){
  const categories=geoapifyCategories[segment];
  if(!categories)throw new Error("Não há categorias Geoapify para esse segmento.");
  const bounds=(place.boundingbox||[]).map(Number);
  const [south,north,west,east]=bounds;
  const filter=[south,north,west,east].every(Number.isFinite)
    ?"rect:"+west+","+south+","+east+","+north
    :"circle:"+place.lon+","+place.lat+",20000";
  const url=new URL("https://api.geoapify.com/v2/places");
  url.searchParams.set("categories",categories.join(","));
  url.searchParams.set("filter",filter);
  url.searchParams.set("limit","500");
  url.searchParams.set("lang","pt");
  url.searchParams.set("apiKey",GEOAPIFY_API_KEY.trim());
  const localController=new AbortController();
  const cancelWithSearch=()=>localController.abort();
  signal.addEventListener("abort",cancelWithSearch,{once:true});
  const requestTimer=setTimeout(()=>localController.abort(),12000);
  try{
    const response=await fetch(url,{signal:localController.signal});
    if(!response.ok)throw new Error("Geoapify respondeu HTTP "+response.status+".");
    const data=await response.json();
    return (Array.isArray(data.features)?data.features:[]).map(feature=>{
      const p=feature.properties||{};
      const raw=p.datasource?.raw||{};
      const coordinates=feature.geometry?.coordinates||[];
      const lat=Number(p.lat??coordinates[1]),lon=Number(p.lon??coordinates[0]);
      const rawType=String(raw.osm_type||"");
      const osmType=({n:"node",w:"way",r:"relation",node:"node",way:"way",relation:"relation"})[rawType]||"";
      const rawId=String(raw.osm_id||"");
      const fallbackId=encodeURIComponent(String(p.place_id||p.name||"local")+"-"+lat+"-"+lon);
      const osmId=osmType&&/^\d+$/.test(rawId)?osmType+"/"+rawId:"geoapify/"+fallbackId;
      const address=[p.address_line1,p.address_line2].filter(Boolean).join(", ");
      return {osmId,name:p.name||raw.name||"",category:Array.isArray(p.categories)?p.categories[0]:segment,segment,address:p.formatted||address,city:p.city||city||"",state:p.state||state||"",phone:p.phone||p.contact?.phone||raw.phone||raw["contact:phone"]||"",site:p.website||p.website_url||raw.website||raw["contact:website"]||"",lat,lon,provider:"Geoapify"};
    });
  }finally{
    clearTimeout(requestTimer);
    signal.removeEventListener("abort",cancelWithSearch);
  }
}
async function searchCnpjaFallback({city,state,segment,phoneOnly,websiteFilter,getAuthToken},signal) {
  if(websiteFilter==="with")throw new Error("A fonte alternativa não confirma a presença de sites. Escolha ‘Todos’ ou ‘Sem site cadastrado’ para usar o fallback.");
  if(typeof getAuthToken!=="function")throw new Error("Não foi possível validar sua sessão do Pegasus Hub.");
  const token=await getAuthToken();
  const response=await fetch("/.netlify/functions/prospect-fallback",{method:"POST",signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({city,state,segment,phoneOnly:Boolean(phoneOnly)})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(payload.error||"A fonte alternativa não está configurada no Netlify.");
  return Array.isArray(payload.results)?payload.results:[];
}

export async function searchProspects({city,state,segment,phoneOnly,websiteFilter,getAuthToken,onProgress=()=>{},reserveRateLimit=reserveMapApiSlot}) {
  const placeText=[city,state].filter(Boolean).join(", ");
  if(!placeText)throw new Error("Informe uma cidade ou um estado.");
  const providerKey=GEOAPIFY_API_KEY.trim()?"geoapify":"overpass";
  const cacheKey="pegasus-prospect:v3:"+providerKey+":"+placeText+":"+segment+":"+phoneOnly+":"+websiteFilter;
  try{
    const cached=JSON.parse(sessionStorage.getItem(cacheKey)||"null");
    if(cached&&Date.now()-cached.at<TTL)return (Array.isArray(cached.results)?cached.results:[]).map(normalizeProspect).filter(Boolean);
  }catch{}
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),25000);
  const prepare=items=>{
    const filtered=items.map(normalizeProspect).filter(Boolean)
      .filter(item=>(!phoneOnly||item.phone)&&(websiteFilter==="all"||websiteFilter==="with"&&item.site||websiteFilter==="without"&&!item.site))
      .map(item=>Object.assign({},item,{segment:item.segment||segment}));
    return [...new Map(filtered.map(item=>[item.osmId,item])).values()];
  };
  const saveResults=results=>{
    try{sessionStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),results}));}catch{}
    return results;
  };
  onProgress("Localizando a região…");
  try{
    const place=await geocode(placeText,controller.signal,reserveRateLimit);
    if(GEOAPIFY_API_KEY.trim()){
      onProgress("Consultando Geoapify…");
      try{
        const geoResults=prepare(await searchGeoapify(place,segment,city,state,controller.signal));
        if(geoResults.length)return saveResults(geoResults);
        throw new Error("A fonte principal não encontrou resultados para essa busca.");
      }catch(error){
        if(controller.signal.aborted)throw error;
        throw new Error("Geoapify não respondeu. Confira a chave e o domínio permitido no Geoapify. "+error.message);
      }
    }    const area=areaFor(place);
    const query="[out:json][timeout:15];("+filtersFor(segment,area)+");out center tags 150;";
    onProgress("Consultando OpenStreetMap…");
    const overpassWait=await reserveRateLimit("overpass");
    await waitFor(overpassWait,controller.signal);
    let response=null,lastRequestError=null;
    for(let index=0;index<OVERPASS_ENDPOINTS.length;index++){
      await pace("overpass",1100,controller.signal);
      const endpointController=new AbortController();
      const cancelWithSearch=()=>endpointController.abort();
      controller.signal.addEventListener("abort",cancelWithSearch,{once:true});
      const endpointTimer=setTimeout(()=>endpointController.abort(),OVERPASS_ENDPOINT_TIMEOUT);
      try{
        response=await fetch(OVERPASS_ENDPOINTS[index],{method:"POST",body:query,signal:endpointController.signal,headers:{"Content-Type":"text/plain;charset=UTF-8"}});
      }catch(error){
        if(controller.signal.aborted)throw new DOMException("Aborted","AbortError");
        lastRequestError=error;
        if(index<OVERPASS_ENDPOINTS.length-1)continue;
        throw new Error("As instâncias públicas do OpenStreetMap demoraram além do limite. Tente uma região menor ou novamente em alguns minutos.");
      }finally{
        clearTimeout(endpointTimer);
        controller.signal.removeEventListener("abort",cancelWithSearch);
      }
      if(response.ok)break;
      if(response.status===429)throw new Error("O serviço recebeu muitas consultas. Aguarde pelo menos 30 segundos e tente novamente.");
      if([403,404,502,503,504].includes(response.status)&&index<OVERPASS_ENDPOINTS.length-1)continue;
      if(response.status>=500)throw new Error("OpenStreetMap/Overpass está temporariamente indisponível (HTTP "+response.status+"). Tente novamente mais tarde.");
      throw new Error("OpenStreetMap/Overpass rejeitou a consulta (HTTP "+response.status+").");
    }
    if(!response?.ok){
      if(lastRequestError)throw lastRequestError;
      throw new Error("Os servidores públicos do OpenStreetMap/Overpass estão temporariamente indisponíveis. Tente novamente mais tarde.");
    }
    const data=await response.json();
    if(data.remark)throw new Error("A consulta foi interrompida pelo OpenStreetMap por tempo ou memória. Tente uma região menor ou um segmento mais específico.");
    const candidates=data.elements.map(item=>{
      const t=item.tags||{};
      const lat=Number(item.lat??item.center?.lat),lon=Number(item.lon??item.center?.lon);
      const address=[t["addr:street"],t["addr:housenumber"]].filter(Boolean).join(", ")||t["addr:place"]||"";
      const site=t.website||t["contact:website"]||"";
      const phone=t.phone||t["contact:phone"]||"";
      return {osmId:item.type+"/"+item.id,name:t.name||"",category:t.amenity||t.shop||t.leisure||t.healthcare||t.tourism||t.office||segment,address,city:t["addr:city"]||city||"",state:t["addr:state"]||state||"",phone,site,lat,lon,provider:"OpenStreetMap"};
    });
    const overpassResults=prepare(candidates);
    if(overpassResults.length)return saveResults(overpassResults);
    throw new Error("A fonte principal não encontrou resultados para essa busca.");
  }catch(error){
    const primaryMessage=error.name==="AbortError"?"A fonte principal demorou além de 25 segundos.":error.message;
    onProgress("Fonte principal indisponível. Tentando a alternativa CNPJá…");
    const fallbackController=new AbortController();
    const fallbackTimeout=setTimeout(()=>fallbackController.abort(),15000);
    try{
      const fallbackResults=prepare(await searchCnpjaFallback({city,state,segment,phoneOnly,websiteFilter,getAuthToken},fallbackController.signal));
      if(!fallbackResults.length)throw new Error("não foram encontrados estabelecimentos com os filtros escolhidos.");
      return saveResults(fallbackResults);
    }catch(fallbackError){
      const fallbackMessage=fallbackError.name==="AbortError"?"a busca alternativa também excedeu o limite":fallbackError.message;
      throw new Error(primaryMessage+" A alternativa CNPJá não respondeu: "+fallbackMessage);
    }finally{clearTimeout(fallbackTimeout);}
  }finally{
    clearTimeout(timeout);
  }
}export function renderProspecting({results,search,selected,companies,loading,error,progress}) {
  const crmIds=new Set(companies.map(c=>c.osmId).filter(Boolean));
  const visibleResults=results.filter(result=>!search.onlyNew||!crmIds.has(result.osmId));
  return `<section class="page-heading"><div><div class="eyebrow">NOVAS OPORTUNIDADES</div><h1>Prospecção</h1><p>Encontre empresas por cidade e segmento e escolha quais registrar no CRM.</p></div><span class="source-credit">${icon("map",14)} ${results[0]?.provider==="CNPJá"?"CNPJá":results[0]?.provider==="Geoapify"?"Geoapify · © OpenStreetMap contributors":"OpenStreetMap contributors"}</span></section><section class="panel prospect-search"><div class="panel-heading"><div><h2>Explorar região</h2><p>Pesquise empresas por cidade, estado e segmento comercial. ${GEOAPIFY_API_KEY.trim()?"Geoapify será consultado primeiro; CNPJá entra como alternativa se a busca falhar ou vier vazia.":"OpenStreetMap será consultado primeiro; CNPJá entra como alternativa se a busca falhar ou vier vazia."}</p></div><span class="free-badge">COTA GRATUITA DISPONÍVEL</span></div><form data-form="prospect-search"><div class="prospect-form-grid"><label>Cidade<input name="city" maxlength="100" value="${escapeHTML(search.city)}" placeholder="Ex.: Campinas"></label><label>Estado (UF ou nome)<input name="state" maxlength="100" value="${escapeHTML(search.state)}" placeholder="Ex.: SP"></label><label>Segmento<select name="segment">${SEGMENTS.map(s=>`<option ${search.segment===s?"selected":""}>${s}</option>`).join("")}</select></label><label>Presença de site<select name="websiteFilter"><option value="without" ${search.websiteFilter!=="with"&&search.websiteFilter!=="all"?"selected":""}>Sem site cadastrado</option><option value="with" ${search.websiteFilter==="with"?"selected":""}>Possui site</option><option value="all" ${search.websiteFilter==="all"?"selected":""}>Todos</option></select></label></div><label class="check-label prospect-phone"><input type="checkbox" name="phoneOnly" ${search.phoneOnly?"checked":""}> Mostrar somente empresas com telefone</label><label class="check-label prospect-phone"><input type="checkbox" name="onlyNew" ${search.onlyNew?"checked":""}> Mostrar somente empresas ainda não cadastradas no CRM</label><div class="form-actions"><span class="muted small">Ausência de cadastro de site não confirma que a empresa não possui site.</span><button class="button button-primary" type="submit" ${loading?"disabled":""}>${loading?`<span class="spinner small-spinner"></span> Buscando…`:icon("search",15)+" Buscar empresas"}</button></div></form>${loading&&progress?'<div class="notice notice-info prospect-progress">'+icon("loader-circle",15)+' '+escapeHTML(progress)+'</div>':""}${error?`<div class="notice notice-error">${icon("circle-alert",16)} ${escapeHTML(error)}</div>`:""}</section>
    <section class="prospect-results-head"><div><h2>Resultados ${visibleResults.length?`<span>${visibleResults.length}</span>`:""}</h2><p>${visibleResults.length?"Confira os dados e selecione oportunidades para o CRM.":results.length?"Todas as empresas desta busca já estão no CRM.":"Os estabelecimentos encontrados aparecerão aqui."}</p></div>${visibleResults.length?`<div class="bulk-actions"><label class="check-label"><input type="checkbox" data-action="select-all" ${selected.size===visibleResults.filter(r=>!crmIds.has(r.osmId)).length&&visibleResults.length?"checked":""}> Selecionar disponíveis</label><button class="button button-secondary" data-action="save-selected" ${selected.size?"":"disabled"}>${icon("save",15)} Salvar selecionadas (${selected.size})</button></div>`:""}</section>
    ${visibleResults.length?`<section class="prospect-list">${visibleResults.map(r=>{const business=companies.find(c=>c.osmId===r.osmId);const saved=Boolean(business);const digitalStatus=business?.digitalStatus||r.digitalStatus;return `<article class="prospect-card"><input class="prospect-check" type="checkbox" data-select-prospect="${escapeHTML(r.osmId)}" ${selected.has(r.osmId)?"checked":""} ${saved?"disabled":""} aria-label="Selecionar ${escapeHTML(r.name)}"><div class="prospect-main"><div class="prospect-title"><div><h3>${escapeHTML(r.name)}</h3>${r.taxId?`<small class="prospect-taxid">CNPJ ${escapeHTML(r.taxId)}</small>`:""}<span class="segment-chip" title="Categoria ${escapeHTML(r.provider||"OpenStreetMap")}: ${escapeHTML(String(r.category).replaceAll("_"," "))}">${escapeHTML(r.segment||String(r.category).replaceAll("_"," "))}</span></div>${saved?`<span class="status-pill status-cliente">${icon("check",12)} No CRM · ${escapeHTML(business.status||"Nova")}</span>`:`<span class="status-pill ${r.site?"digital-positive":"status-nova"}">${escapeHTML(digitalStatus)}</span>`}</div><div class="prospect-details"><span>${icon("map-pin",13)} ${escapeHTML([r.address,r.city,r.state].filter(Boolean).join(", ")||"Endereço não informado")}</span>${r.phone?`<span>${icon("phone",13)} ${escapeHTML(r.phone)}</span>`:""}${r.provider==="CNPJá"&&r.category?`<span>${icon("building-2",13)} Atividade principal: ${escapeHTML(r.category)}</span>`:""}${r.site?`<span>${icon("globe-2",13)} <a target="_blank" rel="noopener" href="${escapeHTML(httpURL(r.site))}">${escapeHTML(r.site)}</a></span>`:""}</div><div class="prospect-actions"><a target="_blank" rel="noopener" href="https://www.google.com/search?q=${r.googleQuery}">${icon("search",13)} Pesquisar no Google</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=${r.lat!=null&&r.lon!=null?`${r.lat}%2C${r.lon}`:r.mapQuery||r.googleQuery}">${icon("map",13)} Ver no Google Maps</a>${r.phone?`<a target="_blank" rel="noopener" href="${whatsappUrl(r.phone)}">${icon("message-circle",13)} WhatsApp</a>`:""}${!r.site?`<button data-action="manual-verify" data-osm="${escapeHTML(r.osmId)}">${icon("badge-check",13)} Registrar ausência verificada</button>`:""}${!saved?`<button data-action="save-prospect" data-osm="${escapeHTML(r.osmId)}">${icon("plus",13)} Adicionar ao CRM</button>`:""}</div></div></article>`}).join("")}</section>`:results.length&&search.onlyNew?emptyState("Nenhuma nova empresa","Os resultados desta busca já estão cadastrados no CRM. Desative o filtro para visualizá-los.","check-check"):emptyState("Pronto para prospectar?","Informe uma cidade ou estado para buscar empresas nesta região.","map-pin")}
    ${results[0]?.provider==="CNPJá"?`<p class="attribution-note">Dados cadastrais consultados via <a href="https://cnpja.com" target="_blank" rel="noopener">CNPJá</a>. A pesquisa retorna até 40 registros por busca nesta integração.</p>`:`<p class="attribution-note">Dados fornecidos por <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>, sob licença ODbL. Consultas limitadas e armazenadas em cache temporário no navegador.</p>`}`;
}

