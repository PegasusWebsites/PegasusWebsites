let installPromptEvent = null;
let installed = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPromptEvent = event;
});

window.addEventListener("appinstalled", () => {
  installed = true;
  installPromptEvent = null;
  window.dispatchEvent(new Event("pegasus-app-installed"));
});

export function isPWAInstalled() {
  return installed || window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

export async function promptPWAInstall() {
  if (isPWAInstalled()) return { outcome: "installed" };
  if (!installPromptEvent) return { outcome: "unavailable" };
  const promptEvent = installPromptEvent;
  installPromptEvent = null;
  await promptEvent.prompt();
  return promptEvent.userChoice;
}

export function getPWAInstallInstructions() {
  const userAgent = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) return "No iPhone ou iPad, abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.";
  if (/Safari/i.test(userAgent) && !/Chrome|Chromium|Edg|Android/i.test(userAgent)) return "No Safari do Mac, escolha Arquivo e depois Adicionar ao Dock.";
  return "Abra o menu do navegador e escolha Instalar Pegasus Hub ou Adicionar à tela inicial.";
}

export function registerPWA() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
  const serviceWorkerUrl = new URL("../sw.js", import.meta.url);
  const scope = new URL("../", import.meta.url).pathname;
  navigator.serviceWorker.register(serviceWorkerUrl, { scope }).catch(error => {
    console.warn("Não foi possível registrar o Pegasus Hub como aplicativo.", error);
  });
}