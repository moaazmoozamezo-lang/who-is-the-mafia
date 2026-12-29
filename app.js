import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, updateDoc, onSnapshot, query, where, orderBy, limit, serverTimestamp, runTransaction, arrayUnion, deleteField } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

/*
  1) Create a Firebase project.
  2) Enable Authentication > Email/Password.
  3) Create Firestore Database.
  4) Paste your Firebase web config below.
*/
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCLK_ny9iDuEGXQyGnA5Pp0g4mGun0GNjg",
  authDomain: "who-is-the-mafia-6ee0b.firebaseapp.com",
  projectId: "who-is-the-mafia-6ee0b",
  storageBucket: "who-is-the-mafia-6ee0b.firebasestorage.app",
  messagingSenderId: "45994062485",
  appId: "1:45994062485:web:ba8296c89257818b18619c",
  measurementId: "G-ZR4GTJ3SYD"
};

const configured = !Object.values(firebaseConfig).some(v => String(v).startsWith("PASTE_"));
let auth, db;
if (configured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

const $ = id => document.getElementById(id);
const state = { user:null, profile:null, register:false, lang:"ar", roomId:null, roomUnsub:null, roomsUnsub:null, roomData:null };
const translations = {
  ar:{onlineGame:"لعبة استنتاج اجتماعي أونلاين",welcome:"مرحباً بك في اللعبة",login:"تسجيل الدخول",authHint:"ادخل إلى حسابك أو أنشئ حساباً جديداً.",email:"البريد الإلكتروني",password:"كلمة المرور",username:"اسم اللاعب",noAccount:"ليس لديك حساب؟",createAccount:"إنشاء حساب",logout:"تسجيل الخروج",heroText:"كوّن فريقك، اكتشف الخائن، ولا تثق بأحد بسهولة.",minPlayers:"أقل عدد لاعبين",online:"اللعب عبر الإنترنت",rooms:"غرف اللعب",dashboard:"لوحة التحكم",hello:"أهلاً،",chooseNext:"مستعد لجولة جديدة؟",wins:"مرات الفوز",losses:"مرات الخسارة",matches:"إجمالي المباريات",winRate:"نسبة الفوز",playOnline:"العب أونلاين",gameRooms:"غرف اللعب",live:"مباشر",createRoom:"إنشاء غرفة",createRoomDesc:"أنشئ غرفة خاصة وشارك الكود مع أصدقائك، أو افتحها للعامة.",roomName:"اسم الغرفة",roomType:"نوع الغرفة",publicRoom:"عامة",privateRoom:"خاصة بكود",maxPlayers:"الحد الأقصى للاعبين",create:"إنشاء الغرفة",joinRoom:"انضم لغرفة",joinRoomDesc:"عندك كود غرفة؟ اكتبه هنا للانضمام إلى أصحابك.",roomCode:"كود الغرفة",join:"انضمام",or:"أو",browseRooms:"استعراض الغرف العامة",findPlayers:"ابحث عن لاعبين",publicRooms:"الغرف العامة",loadingRooms:"جاري تحميل الغرف...",roomLobby:"ردهة الغرفة",copy:"نسخ",leave:"مغادرة الغرفة",startGame:"بدء اللعبة",footer:"لا تثق بأحد. اكتشف الحقيقة.",waiting:"في انتظار اللاعبين",players:"لاعبون",roomFull:"الغرفة ممتلئة",joinNow:"انضم الآن",host:"المضيف",you:"أنت",roomCreated:"تم إنشاء الغرفة",joined:"انضممت إلى الغرفة",left:"غادرت الغرفة",copied:"تم نسخ الكود",needFour:"تحتاج الغرفة إلى 4 لاعبين على الأقل لبدء اللعبة.",hostOnly:"المضيف فقط يمكنه بدء اللعبة.",starting:"سيتم تفعيل نظام المباراة في المرحلة التالية.",badCode:"كود الغرفة غير صحيح أو الغرفة غير متاحة.",configMissing:"أضف إعدادات Firebase أولاً في ملف public/app.js.",authError:"حدث خطأ. تحقق من البيانات وحاول مرة أخرى.",profileError:"تعذر تحميل بيانات الحساب.",roomError:"تعذر تنفيذ العملية. تحقق من إعدادات Firebase وقواعد Firestore."},
  en:{onlineGame:"ONLINE SOCIAL DEDUCTION GAME",welcome:"WELCOME TO THE GAME",login:"Log in",authHint:"Sign in or create a new account.",email:"Email address",password:"Password",username:"Player name",noAccount:"Don't have an account?",createAccount:"Create account",logout:"Log out",heroText:"Build your crew, find the traitor, and trust no one.",minPlayers:"MINIMUM PLAYERS",online:"ONLINE PLAY",rooms:"GAME ROOMS",dashboard:"DASHBOARD",hello:"Hello,",chooseNext:"Ready for another round?",wins:"WINS",losses:"LOSSES",matches:"TOTAL MATCHES",winRate:"WIN RATE",playOnline:"PLAY ONLINE",gameRooms:"Game rooms",live:"LIVE",createRoom:"Create a room",createRoomDesc:"Create a private room and share its code, or make it public.",roomName:"Room name",roomType:"Room type",publicRoom:"Public",privateRoom:"Private code",maxPlayers:"Maximum players",create:"Create room",joinRoom:"Join a room",joinRoomDesc:"Have a room code? Enter it to join your friends.",roomCode:"ROOM CODE",join:"Join room",or:"OR",browseRooms:"Browse public rooms",findPlayers:"FIND PLAYERS",publicRooms:"Public rooms",loadingRooms:"Loading rooms...",roomLobby:"ROOM LOBBY",copy:"Copy",leave:"Leave room",startGame:"Start game",footer:"Trust no one. Find the truth.",waiting:"Waiting for players",players:"players",roomFull:"Room is full",joinNow:"Join now",host:"Host",you:"You",roomCreated:"Room created",joined:"You joined the room",left:"You left the room",copied:"Code copied",needFour:"At least 4 players are required to start.",hostOnly:"Only the host can start the game.",starting:"The match system will be added in the next development stage.",badCode:"Invalid code or room unavailable.",configMissing:"Add your Firebase config first in public/app.js.",authError:"Something went wrong. Check your details and try again.",profileError:"Could not load your account.",roomError:"Action failed. Check Firebase setup and Firestore rules."}
};
function t(k){return translations[state.lang][k]||k}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2600)}
function applyLang(){
  document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==="ar"?"rtl":"ltr";document.body.dir=document.documentElement.dir;
  document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(translations[state.lang][k])el.textContent=t(k)});
  $("langBtn").textContent=state.lang==="ar"?"EN":"عربي";
  $("authTitle").textContent=state.register?t("createAccount"):t("login");
  $("authSubmit").textContent=state.register?t("createAccount"):t("login");
  $("switchText").textContent=state.register?(state.lang==="ar"?"لديك حساب بالفعل؟":"Already have an account?"):t("noAccount");
  $("switchAuth").textContent=state.register?t("login"):t("createAccount");
}
function showAuth(){ $("authView").classList.remove("hidden");$("appView").classList.add("hidden");$("logoutBtn").classList.add("hidden"); }
function showApp(){ $("authView").classList.add("hidden");$("appView").classList.remove("hidden");$("logoutBtn").classList.remove("hidden"); }
function requireFirebase(){if(!configured){$("authMessage").textContent=t("configMissing");toast(t("configMissing"));return false}return true}
function cleanName(s){return String(s||"Player").trim().replace(/[<>]/g,"").slice(0,18)||"Player"}
async function ensureProfile(user, desiredName){
  const ref=doc(db,"users",user.uid), snap=await getDoc(ref);
  if(!snap.exists()){
    const profile={uid:user.uid,email:user.email||"",displayName:cleanName(desiredName||user.email?.split("@")[0]),wins:0,losses:0,matches:0,createdAt:serverTimestamp()};
    await setDoc(ref,profile);return profile;
  }
  return snap.data();
}
async function renderProfile(){
  const p=state.profile||{};const n=p.displayName||"Player";
  $("displayName").textContent=n;$("avatar").textContent=n.slice(0,1).toUpperCase();
  $("wins").textContent=p.wins||0;$("losses").textContent=p.losses||0;$("matches").textContent=p.matches||0;
  const m=(p.wins||0)+(p.losses||0);$("winRate").textContent=(m?Math.round((p.wins||0)/m*100):0)+"%";
}
function randomCode(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";for(let i=0;i<6;i++)s+=chars[Math.floor(Math.random()*chars.length)];return s}
async function createRoom(e){
  e.preventDefault();if(!requireFirebase())return;
  try{
    const name=cleanName($("roomName").value||"Mafia Room"),type=$("roomType").value,max=Number($("maxPlayers").value),code=randomCode();
    const room={name,type,code,hostUid:state.user.uid,hostName:state.profile.displayName,status:"waiting",maxPlayers:max,minPlayers:4,players:[{uid:state.user.uid,name:state.profile.displayName,joinedAt:Date.now()}],createdAt:serverTimestamp()};
    const ref=await addDoc(collection(db,"rooms"),room);await openRoom(ref.id);toast(t("roomCreated"));
  }catch(err){console.error(err);toast(t("roomError"))}
}
async function joinRoomByCode(code){
  if(!requireFirebase())return;
  try{
    const q=query(collection(db,"rooms"),where("code","==",code.toUpperCase()),where("status","==","waiting"),limit(1));
    const snap=await new Promise((resolve,reject)=>{const unsub=onSnapshot(q,s=>{unsub();resolve(s)},reject)});
    if(snap.empty)throw new Error("not-found");
    await joinRoom(snap.docs[0].id);
  }catch(err){console.error(err);toast(err.message==="not-found"?t("badCode"):t("roomError"))}
}
async function joinRoom(roomId){
  const ref=doc(db,"rooms",roomId);
  await runTransaction(db,async tx=>{
    const snap=await tx.get(ref);if(!snap.exists())throw new Error("missing");
    const r=snap.data();if(r.status!=="waiting")throw new Error("started");
    const players=r.players||[];if(players.some(p=>p.uid===state.user.uid))return;
    if(players.length>=r.maxPlayers)throw new Error("full");
    tx.update(ref,{players:[...players,{uid:state.user.uid,name:state.profile.displayName,joinedAt:Date.now()}]});
  });
  await openRoom(roomId);toast(t("joined"));
}
async function openRoom(roomId){
  closeRoom();state.roomId=roomId;$("lobbyPanel").classList.remove("hidden");$("lobbyMessage").textContent="";
  state.roomUnsub=onSnapshot(doc(db,"rooms",roomId),snap=>{
    if(!snap.exists()){closeRoom();return}
    state.roomData={id:snap.id,...snap.data()};renderLobby();
  });
  $("lobbyPanel").scrollIntoView({behavior:"smooth",block:"center"});
}
function renderLobby(){
  const r=state.roomData;if(!r)return;
  $("lobbyName").textContent=r.name;$("lobbyCode").textContent=r.code;
  $("lobbyStatus").textContent=`${(r.players||[]).length} / ${r.maxPlayers} ${t("players")} · ${t("waiting")}`;
  $("lobbyPlayers").innerHTML="";
  (r.players||[]).forEach(p=>{
    const el=document.createElement("div");el.className="player-chip";
    const dot=document.createElement("span");dot.className="player-dot";dot.textContent=(p.name||"P").slice(0,1).toUpperCase();
    const nm=document.createElement("span");nm.textContent=p.name+(p.uid===r.hostUid?" ★":"")+(p.uid===state.user.uid?" ("+t("you")+")":"");
    el.append(dot,nm);$("lobbyPlayers").append(el);
  });
  $("startGame").disabled=r.hostUid!==state.user.uid||(r.players||[]).length<4;
}
async function leaveRoom(){
  if(!state.roomId)return;
  const r=state.roomData,ref=doc(db,"rooms",state.roomId);
  try{
    await runTransaction(db,async tx=>{
      const snap=await tx.get(ref);if(!snap.exists())return;
      const d=snap.data(),remaining=(d.players||[]).filter(p=>p.uid!==state.user.uid);
      if(!remaining.length){tx.delete(ref);return}
      const patch={players:remaining};
      if(d.hostUid===state.user.uid){patch.hostUid=remaining[0].uid;patch.hostName=remaining[0].name}
      tx.update(ref,patch);
    });
    closeRoom();toast(t("left"));
  }catch(e){console.error(e);toast(t("roomError"))}
}
function closeRoom(){if(state.roomUnsub)state.roomUnsub();state.roomUnsub=null;state.roomId=null;state.roomData=null;$("lobbyPanel").classList.add("hidden")}
function listenPublicRooms(){
  if(state.roomsUnsub)state.roomsUnsub();
  const q=query(collection(db,"rooms"),where("type","==","public"),where("status","==","waiting"),orderBy("createdAt","desc"),limit(20));
  state.roomsUnsub=onSnapshot(q,snap=>{
    $("publicRooms").innerHTML="";$("roomCount").textContent=snap.size;
    if(snap.empty){$("publicRooms").innerHTML=`<div class="empty-state">${state.lang==="ar"?"لا توجد غرف عامة حالياً. أنشئ غرفة وابدأ اللعب!":"No public rooms yet. Create one and start playing!"}</div>`;return}
    snap.forEach(d=>{
      const r=d.data(),card=document.createElement("article");card.className="room-card";
      const h=document.createElement("h3");h.textContent=r.name;
      const p=document.createElement("p");p.textContent=`${r.players?.length||0} / ${r.maxPlayers} ${t("players")}`;
      const meta=document.createElement("div");meta.className="room-meta";meta.textContent=`${t("host")}: ${r.hostName||"Player"}`;
      const btn=document.createElement("button");btn.className="primary";btn.textContent=t("joinNow");btn.disabled=(r.players?.length||0)>=r.maxPlayers;btn.onclick=()=>joinRoom(d.id).catch(e=>{console.error(e);toast(t("roomError"))});
      card.append(h,p,meta,btn);$("publicRooms").append(card);
    });
  },err=>{console.error(err);$("publicRooms").innerHTML=`<div class="empty-state">${t("roomError")}</div>`});
}
$("langBtn").onclick=()=>{state.lang=state.lang==="ar"?"en":"ar";applyLang();if(state.roomData)renderLobby();};
$("switchAuth").onclick=()=>{state.register=!state.register;$("usernameWrap").classList.toggle("hidden",!state.register);$("password").autocomplete=state.register?"new-password":"current-password";$("authMessage").textContent="";applyLang()};
$("authForm").onsubmit=async e=>{
  e.preventDefault();if(!requireFirebase())return;
  const email=$("email").value.trim(),password=$("password").value;
  $("authSubmit").disabled=true;$("authMessage").textContent="";
  try{
    if(state.register){const cred=await createUserWithEmailAndPassword(auth,email,password);state.profile=await ensureProfile(cred.user,$("username").value); }
    else await signInWithEmailAndPassword(auth,email,password);
  }catch(err){console.error(err);$("authMessage").textContent=err.code?.includes("email-already")?"البريد الإلكتروني مستخدم بالفعل.":err.code?.includes("weak-password")?"كلمة المرور يجب أن تكون 6 أحرف على الأقل.":t("authError")}
  finally{$("authSubmit").disabled=false}
};
$("logoutBtn").onclick=()=>signOut(auth);
$("createRoomForm").onsubmit=createRoom;
$("joinRoomForm").onsubmit=e=>{e.preventDefault();joinRoomByCode($("roomCode").value.trim())};
$("refreshRooms").onclick=()=>{listenPublicRooms();toast(state.lang==="ar"?"تم تحديث قائمة الغرف":"Room list refreshed")};
$("leaveRoom").onclick=leaveRoom;
$("copyCode").onclick=async()=>{if(state.roomData){await navigator.clipboard.writeText(state.roomData.code);toast(t("copied"))}};
$("startGame").onclick=()=>{if(!state.roomData)return;if(state.roomData.hostUid!==state.user.uid){toast(t("hostOnly"));return}if((state.roomData.players||[]).length<4){toast(t("needFour"));return}toast(t("starting"))};

if(configured){
  onAuthStateChanged(auth,async user=>{
    state.user=user;
    if(user){
      try{state.profile=await ensureProfile(user);await renderProfile();showApp();listenPublicRooms()}
      catch(e){console.error(e);toast(t("profileError"))}
    }else{state.profile=null;closeRoom();if(state.roomsUnsub)state.roomsUnsub();showAuth()}
  });
}else{showAuth()}
applyLang();
