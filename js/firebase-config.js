// Preencha com os dados do app Web do Firebase. Este arquivo não contém segredos.
export const firebaseConfig = {
  apiKey: "AIzaSyAd8FpDoY7xL9vlaBNH8VmhdTz18Y66Oeo",
  authDomain: "pegasushub-3347e.firebaseapp.com",
  projectId: "pegasushub-3347e",
  storageBucket: "pegasushub-3347e.firebasestorage.app",
  messagingSenderId: "658951758702",
  appId: "1:658951758702:web:b27194d7c9e14c45d7177f"
};

// Adicione aqui somente os dois UIDs autorizados, após criar as contas no Firebase Auth.
// A mesma lista deve ser aplicada em firestore.rules. As regras são a proteção real.
export const AUTHORIZED_UIDS = ["KPsOvdg00PS2M8J3BAfCdzgaDG23", "G5Rton86FRUKVtDVNnvtbI09d8W2"];

export const isFirebaseConfigured = () =>
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) &&
  !Object.values(firebaseConfig).some(value => typeof value === "string" && value.startsWith("COLE_") || value === "SEU_PROJETO");
