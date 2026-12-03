import { auth, configured } from "../firebase.js";
import { AUTHORIZED_UIDS } from "../firebase-config.js";

const loadAuth=()=>import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js");
export const isAuthorized = user => Boolean(user && AUTHORIZED_UIDS.includes(user.uid));
export const observeSession = async callback => configured && auth ? (await loadAuth()).onAuthStateChanged(auth, callback) : () => {};
export const login = async (email,password) => (await loadAuth()).signInWithEmailAndPassword(auth,email,password);
export const logout = async () => auth ? (await loadAuth()).signOut(auth) : undefined;
export const resetPassword = async email => (await loadAuth()).sendPasswordResetEmail(auth,email);
export const updateUserProfile = async displayName => (await loadAuth()).updateProfile(auth.currentUser,{displayName});
export const changePassword = async (currentPassword,newPassword) => {
  const {EmailAuthProvider,reauthenticateWithCredential,updatePassword}=await loadAuth();
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email,currentPassword);
  await reauthenticateWithCredential(user,credential);
  return updatePassword(user,newPassword);
};
