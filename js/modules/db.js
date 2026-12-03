import { db } from "../firebase.js";

const FIRESTORE_SDK="https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const allowedCollections=new Set(["companies","projects","meetings","activities","users","settings"]);
const loadFirestore=()=>import(FIRESTORE_SDK);
const assertReady=name=>{
  if(!db)throw new Error("Conexão com o Firestore indisponível.");
  if(!allowedCollections.has(name))throw new Error("Coleção não autorizada.");
};
const refFor=(sdk,name,id)=>id?sdk.doc(db,name,id):sdk.collection(db,name);

function subscribe(queryFactory,callback,onError) {
  if(!db){onError?.(new Error("Conexão com o Firestore indisponível."));return ()=>{};}
  let unsubscribe=()=>{},cancelled=false;
  loadFirestore().then(sdk=>{
    if(cancelled)return;
    const queryRef=queryFactory(sdk);
    unsubscribe=sdk.onSnapshot(queryRef,callback,error=>onError?.(error));
  }).catch(error=>onError?.(error));
  return ()=>{cancelled=true;unsubscribe();};
}

export const subscribeCollection=(name,callback,onError=()=>{})=>{
  try{assertReady(name);}catch(error){onError(error);return ()=>{};}
  return subscribe(sdk=>sdk.query(refFor(sdk,name),sdk.orderBy("updatedAt","desc")),snapshot=>callback(snapshot.docs.map(item=>({id:item.id,...item.data()}))),onError);
};
export const subscribeRecentActivities=(callback,onError=()=>{})=>{
  try{assertReady("activities");}catch(error){onError(error);return ()=>{};}
  return subscribe(sdk=>sdk.query(refFor(sdk,"activities"),sdk.orderBy("createdAt","desc"),sdk.limit(12)),snapshot=>callback(snapshot.docs.map(item=>({id:item.id,...item.data()}))),onError);
};
export const createRecord=async(name,data)=>{assertReady(name);const sdk=await loadFirestore();return sdk.addDoc(refFor(sdk,name),{...data,createdAt:sdk.serverTimestamp(),updatedAt:sdk.serverTimestamp()});};
export const updateRecord=async(name,id,data)=>{assertReady(name);const sdk=await loadFirestore();return sdk.updateDoc(refFor(sdk,name,id),{...data,updatedAt:sdk.serverTimestamp()});};
export const removeRecord=async(name,id)=>{assertReady(name);const sdk=await loadFirestore();return sdk.deleteDoc(refFor(sdk,name,id));};
export const saveUserDoc=async(uid,data)=>{assertReady("users");const sdk=await loadFirestore();return sdk.setDoc(refFor(sdk,"users",uid),{...data,updatedAt:sdk.serverTimestamp()},{merge:true});};
export const saveSettings=async(uid,data)=>{assertReady("settings");const sdk=await loadFirestore();return sdk.setDoc(refFor(sdk,"settings",uid),{...data,updatedAt:sdk.serverTimestamp()},{merge:true});};
export const subscribeUserSettings=(uid,callback,onError=()=>{})=>{
  try{assertReady("settings");}catch(error){onError(error);return ()=>{};}
  return subscribe(sdk=>sdk.doc(db,"settings",uid),snapshot=>callback(snapshot.exists()?snapshot.data():{}),onError);
};

export const reserveMapApiSlot=async service=>{
  assertReady("settings");
  if(!["nominatim","overpass"].includes(service))throw new Error("Serviço de mapa não autorizado.");
  const sdk=await loadFirestore();
  return sdk.runTransaction(db,async transaction=>{
    const lockRef=sdk.doc(db,"settings","_map_api_rate_limit");
    const snapshot=await transaction.get(lockRef);
    const field=service==="nominatim"?"lastNominatimAt":"lastOverpassAt";
    const previous=snapshot.exists()?snapshot.data():{};
    const lastRequestAt=Number(previous[field])||0;
    const now=Date.now();
    const scheduledAt=Math.max(now,lastRequestAt+1100);
    transaction.set(lockRef,{...previous,[field]:scheduledAt,updatedAt:sdk.serverTimestamp()});
    return Math.max(0,scheduledAt-now);
  });
};

