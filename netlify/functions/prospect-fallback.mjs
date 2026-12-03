const DEFAULT_ORIGIN = "https://pegasushub.netlify.app";
const STATE_CODES = {
  AC:"ACRE", AL:"ALAGOAS", AP:"AMAPÁ", AM:"AMAZONAS", BA:"BAHIA", CE:"CEARÁ", DF:"DISTRITO FEDERAL",
  ES:"ESPÍRITO SANTO", GO:"GOIÁS", MA:"MARANHÃO", MT:"MATO GROSSO", MS:"MATO GROSSO DO SUL",
  MG:"MINAS GERAIS", PA:"PARÁ", PB:"PARAÍBA", PR:"PARANÁ", PE:"PERNAMBUCO", PI:"PIAUÍ",
  RJ:"RIO DE JANEIRO", RN:"RIO GRANDE DO NORTE", RS:"RIO GRANDE DO SUL", RO:"RONDÔNIA", RR:"RORAIMA",
  SC:"SANTA CATARINA", SP:"SÃO PAULO", SE:"SERGIPE", TO:"TOCANTINS"
};
const CNAE_BY_SEGMENT = {
  Restaurante:["5611201","5611202","5611203"], Academia:["9313100"], Clínica:["8630501","8630502","8630503"],
  Dentista:["8630504"], Barbearia:["9602501"], Oficina:["4520001","4520002","4520003","4520004","4520005","4520006","4520007"],
  Imobiliária:["6821801","6821802"], Hotel:["5510801","5510802"], "Pet shop":["4789004"]
};
const normalize = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
const json = value => JSON.stringify(value);

function allowedOrigins() {
  return String(process.env.PEGASUS_ALLOWED_ORIGINS || process.env.PEGASUS_APP_ORIGIN || DEFAULT_ORIGIN)
    .split(",").map(value => value.trim()).filter(Boolean);
}

function reply(statusCode, payload, origin) {
  return {
    statusCode,
    headers: {
      "Content-Type":"application/json; charset=utf-8",
      "Cache-Control":"no-store",
      "Access-Control-Allow-Origin":origin,
      "Access-Control-Allow-Methods":"POST, OPTIONS",
      "Access-Control-Allow-Headers":"Authorization, Content-Type",
      "Vary":"Origin"
    },
    body:json(payload)
  };
}

async function fetchJson(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {...options, signal:controller.signal});
    const payload = await response.json().catch(() => ({}));
    return {response, payload};
  } finally { clearTimeout(timer); }
}

async function authorize(event) {
  const token = String(event.headers?.authorization || event.headers?.Authorization || "").replace(/^Bearer\s+/i, "").trim();
  const apiKey = process.env.FIREBASE_API_KEY;
  const allowedUids = String(process.env.PEGASUS_AUTHORIZED_UIDS || "").split(",").map(uid => uid.trim()).filter(Boolean);
  if (!token || !apiKey || !allowedUids.length) throw Object.assign(new Error("A autenticação do fallback ainda não foi configurada no Netlify."), {statusCode:503});
  const url = new URL("https://identitytoolkit.googleapis.com/v1/accounts:lookup");
  url.searchParams.set("key", apiKey);
  const {response, payload} = await fetchJson(url, {method:"POST", headers:{"Content-Type":"application/json"}, body:json({idToken:token})}, 3500);
  const uid = payload.users?.[0]?.localId;
  if (!response.ok || !uid) throw Object.assign(new Error("Sua sessão do Firebase expirou. Entre novamente no Pegasus Hub."), {statusCode:401});
  if (!allowedUids.includes(uid)) throw Object.assign(new Error("Sua conta não está autorizada a usar esta busca."), {statusCode:403});
}

async function municipalityFor(city, stateInput) {
  const stateText = String(stateInput || "").trim();
  const stateCode = /^[A-Za-z]{2}$/.test(stateText) ? stateText.toUpperCase() : Object.entries(STATE_CODES).find(([,name]) => normalize(name) === normalize(stateText))?.[0] || "";
  const url = new URL("https://servicodados.ibge.gov.br/api/v1/localidades/municipios");
  url.searchParams.set("nome", city);
  const {response, payload} = await fetchJson(url, {headers:{Accept:"application/json"}}, 3500);
  if (!response.ok || !Array.isArray(payload)) throw Object.assign(new Error("Não consegui validar a cidade no IBGE agora."), {statusCode:502});
  const matches = payload.filter(item => normalize(item.nome) === normalize(city)).map(item => ({
    id:item.id,
    name:item.nome,
    state:item.microrregiao?.mesorregiao?.UF?.sigla || item.regiaoImediata?.regiaoIntermediaria?.UF?.sigla || ""
  }));
  const narrowed = stateCode ? matches.filter(item => item.state === stateCode) : matches;
  if (!narrowed.length) throw Object.assign(new Error(stateCode ? "Não encontrei essa cidade nessa UF. Confira cidade e estado." : "Não encontrei essa cidade. Confira a escrita e informe a UF."), {statusCode:400});
  if (narrowed.length > 1) throw Object.assign(new Error("Há mais de uma cidade com esse nome. Informe a UF para continuar."), {statusCode:400});
  return narrowed[0];
}

function phoneText(phones) {
  const list = Array.isArray(phones) ? phones : phones ? [phones] : [];
  const phone = list.find(item => item?.number) || list[0];
  if (!phone) return "";
  const full = String(phone.number || "").replace(/\D/g, "");
  const area = String(phone.area || "").replace(/\D/g, "");
  return full.startsWith(area) || !area ? full : area + full;
}

function toProspect(record, municipality, selectedSegment) {
  const taxId = String(record.taxId || "").replace(/\D/g, "");
  if (taxId.length !== 14) return null;
  const address = record.address || {};
  const addressCity = typeof address.city === "string" ? address.city : address.city?.name;
  const primaryActivity = record.primaryActivity || record.mainActivity || {};
  const name = String(record.tradeName || record.alias || record.company?.legalName || record.company?.name || "").trim();
  if (!name) return null;
  const street = [address.street, address.number, address.details].filter(Boolean).join(", ");
  const locality = [address.district, addressCity || municipality.name].filter(Boolean).join(" · ");
  return {
    osmId:"cnpja/" + taxId,
    taxId,
    name,
    category:String(primaryActivity.label || primaryActivity.text || primaryActivity.description || selectedSegment || "Empresa"),
    segment:selectedSegment,
    address:[street, locality].filter(Boolean).join(" — "),
    city:addressCity || municipality.name,
    state:address.state || municipality.state,
    phone:phoneText(record.phones),
    site:"",
    lat:null,
    lon:null,
    provider:"CNPJá"
  };
}

export const handler = async event => {
  const requestOrigin = String(event.headers?.origin || event.headers?.Origin || "");
  const origin = allowedOrigins().includes(requestOrigin) ? requestOrigin : allowedOrigins()[0];
  if (event.httpMethod === "OPTIONS") return reply(200, {}, origin);
  if (event.httpMethod !== "POST") return reply(405, {error:"Método não permitido."}, origin);
  if (requestOrigin && !allowedOrigins().includes(requestOrigin)) return reply(403, {error:"Origem não autorizada."}, origin);
  try {
    await authorize(event);
    const input = JSON.parse(event.body || "{}");
    const city = String(input.city || "").trim().slice(0,100);
    const state = String(input.state || "").trim().slice(0,60);
    const segment = String(input.segment || "").trim();
    if (!city || !segment) return reply(400, {error:"Informe cidade e segmento."}, origin);
    if (!process.env.CNPJA_API_KEY) return reply(503, {error:"O fallback CNPJá ainda não está configurado nas variáveis do Netlify."}, origin);
    const municipality = await municipalityFor(city, state);
    const url = new URL("https://api.cnpja.com/v2/establishments");
    url.searchParams.set("address.municipality.in", String(municipality.id));
    url.searchParams.set("status.code.in", "ACTIVE");
    url.searchParams.set("limit", "40");
    if (input.phoneOnly) url.searchParams.set("phones.gte", "1");
    const cnaes = CNAE_BY_SEGMENT[segment];
    if (cnaes?.length) url.searchParams.set("primaryActivity.code.in", cnaes.join(","));
    const {response, payload} = await fetchJson(url, {headers:{Authorization:process.env.CNPJA_API_KEY,Accept:"application/json"}}, 6000);
    if (response.status === 401 || response.status === 403) return reply(502, {error:"A chave da API CNPJá foi recusada. Revise a variável CNPJA_API_KEY no Netlify."}, origin);
    if (response.status === 429) return reply(503, {error:"A cota da API CNPJá foi atingida. Tente mais tarde."}, origin);
    if (!response.ok) return reply(502, {error:"A API CNPJá está temporariamente indisponível (HTTP " + response.status + ")."}, origin);
    const records = Array.isArray(payload.records) ? payload.records : Array.isArray(payload.data) ? payload.data : Array.isArray(payload) ? payload : [];
    const results = records.map(record => toProspect(record, municipality, segment)).filter(Boolean);
    return reply(200, {results, source:"CNPJá", city:municipality.name, state:municipality.state}, origin);
  } catch (error) {
    const statusCode = Number(error.statusCode) || (error.name === "AbortError" ? 504 : 500);
    const message = error.name === "AbortError" ? "Uma das fontes demorou além do limite." : error.message || "Não consegui completar a busca alternativa.";
    return reply(statusCode, {error:message}, origin);
  }
};
