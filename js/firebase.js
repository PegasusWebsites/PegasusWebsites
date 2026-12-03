import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

export const configured = isFirebaseConfigured();
export let firebaseApp = null;
export let auth = null;
export let db = null;
export let firebaseLoadError = null;

if (configured) {
  try {
    const [appSdk,authSdk,firestoreSdk]=await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")
    ]);
    firebaseApp=appSdk.initializeApp(firebaseConfig);
    auth=authSdk.getAuth(firebaseApp);
    db=firestoreSdk.getFirestore(firebaseApp);
  } catch(error) {
    firebaseLoadError=error;
  }
}
