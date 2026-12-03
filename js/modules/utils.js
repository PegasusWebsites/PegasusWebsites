export const COMPANY_STATUSES = ["Nova", "Contato iniciado", "Sem resposta", "Somente ligações", "Interessada", "Em negociação", "Retornar", "Cliente", "Sem interesse"];
export const CONTACT_STATUSES = ["Sem interesse", "Interessada", "Em negociação", "Retornar"];
export const CONTACT_OUTCOMES = ["Atendeu", "Não atendeu", "WhatsApp"];
export const PROJECT_STATUSES = ["Aguardando início", "Briefing", "Desenvolvimento", "Revisão", "Entregue"];
export const SEGMENTS = ["Restaurante", "Academia", "Clínica", "Dentista", "Barbearia", "Oficina", "Imobiliária", "Loja", "Hotel", "Pet shop", "Prestador de serviços", "Outro"];
export const DIGITAL_STATUSES = ["Não verificado", "Possui site", "Sem site cadastrado", "Ausência verificada manualmente"];
export const textValue = value => {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(", ");
  if (typeof value === "object") {
    for (const key of ["tradeName", "name", "legalName", "displayName", "label", "value", "description"]) {
      if (value[key] != null) {
        const result = textValue(value[key]);
        if (result) return result;
      }
    }
  }
  return "";
};
export const escapeHTML = value => textValue(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export const parseDate = value => {
  if (value?.toDate) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year,month,day]=value.split("-").map(Number);
    return new Date(year,month-1,day);
  }
  return new Date(value);
};
export const localDateString = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
export const todayISO = () => localDateString(new Date());
export const addCalendarDays = (value,days) => { const date=parseDate(value);date.setDate(date.getDate()+days);return localDateString(date); };
export const fmtDate = value => {
  if (!value) return "—";
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", {day:"2-digit", month:"short", year:"numeric"}).format(date);
};
export const fmtShortDate = value => {
  if (!value) return "—";
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("pt-BR", {day:"2-digit", month:"short"}).format(date);
};
export const dateValue = value => {
  if (!value) return "";
  const date = parseDate(value);
  return Number.isNaN(date.getTime()) ? "" : localDateString(date);
};
export const initials = value => String(value || "P").split(/\s+/).filter(Boolean).slice(0,2).map(word => word[0]).join("").toUpperCase();
export const slug = value => String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const statusClass = value => `status-${slug(value)}`;
export const icon = (name, size=16) => `<i data-lucide="${escapeHTML(name)}" width="${size}" height="${size}"></i>`;
export const digits = value => String(value || "").replace(/\D/g, "");
export const httpURL = value => {
  const raw=String(value||"").trim();
  const candidate=/^https?:\/\//i.test(raw)?raw:`https://${raw}`;
  try { const url=new URL(candidate);return ["http:","https:"].includes(url.protocol)?url.href:"#"; }
  catch { return "#"; }
};
export const normalizeEntityName = value => String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
export const isDuplicateCompany = (candidate,existing,excludeId="") => {
  const name=normalizeEntityName(candidate.name),city=normalizeEntityName(candidate.city),state=normalizeEntityName(candidate.state);
  const email=String(candidate.email||"").trim().toLowerCase();
  const phones=[digits(candidate.phone),digits(candidate.whatsapp)].filter(number=>number.length>=8);
  return existing.some(item=>{
    if(item.id===excludeId)return false;
    if(candidate.osmId&&item.osmId===candidate.osmId)return true;
    const otherEmail=String(item.email||"").trim().toLowerCase();
    const otherPhones=[digits(item.phone),digits(item.whatsapp)].filter(number=>number.length>=8);
    if(email&&otherEmail===email)return true;
    if(phones.some(number=>otherPhones.includes(number)))return true;
    return Boolean(name&&name===normalizeEntityName(item.name)&&city===normalizeEntityName(item.city)&&state===normalizeEntityName(item.state));
  });
};
export const whatsappUrl = (phone, message="") => {
  const number = digits(phone);
  const brazilNumber = number.length >= 10 && !number.startsWith("55") ? `55${number}` : number;
  return `https://wa.me/${brazilNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
};
export const daysUntil = value => {
  const date = parseDate(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  return Math.round((new Date(date.getFullYear(),date.getMonth(),date.getDate()) - new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())) / 86400000);
};
export const emptyState = (title, description, iconName="inbox") => `<div class="empty-state"><div class="empty-icon">${icon(iconName,22)}</div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(description)}</p></div>`;

