const firebaseConfig = {
  apiKey: "AIzaSyAVRERDV1NLf1nh1QzL1W6No8Pz134vWD8",
  authDomain: "millionaire-sim.firebaseapp.com",
  projectId: "millionaire-sim",
  storageBucket: "millionaire-sim.firebasestorage.app",
  messagingSenderId: "139082872484",
  appId: "1:139082872484:web:4d66fab40d161ce0521831"
};

let db = null;
try {
  if (window.firebase) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
  }
} catch (e) {}

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  if (tg.bindCssVars) tg.bindCssVars();
  if (tg.requestFullscreen) {
    try { tg.requestFullscreen(); } catch (e) {}
  }
}

let userId = localStorage.getItem("my_tg_id") || ("u_" + Math.floor(100000 + Math.random() * 900000));
let userName = localStorage.getItem("my_tg_name") || "Инвестор";
let startParam = "";

function applyUserUI() {
  document.getElementById("uName").textContent = userName + " ✏️";
  document.getElementById("uAvatar").textContent = userName.replace("@", "").charAt(0).toUpperCase();
}

function syncTelegramUser() {
  const app = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (!app || !app.initDataUnsafe) return;
  if (app.initDataUnsafe.user) {
    const u = app.initDataUnsafe.user;
    userId = String(u.id);
    localStorage.setItem("my_tg_id", userId);
    const fullName = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
    if (fullName) {
      userName = fullName;
      localStorage.setItem("my_tg_name", userName);
    } else if (u.username) {
      userName = "@" + u.username;
      localStorage.setItem("my_tg_name", userName);
    }
    applyUserUI();
  }
  if (app.initDataUnsafe.start_param) {
    startParam = String(app.initDataUnsafe.start_param);
  }
}

syncTelegramUser();
applyUserUI();
setTimeout(syncTelegramUser, 400);

function changeNick() {
  const val = prompt("Введи своё имя для мирового рейтинга (до 16 символов):", userName);
  if (!val) return;
  const clean = val.trim().slice(0, 16);
  if (clean.length >= 2) {
    userName = clean;
    localStorage.setItem("my_tg_name", userName);
    applyUserUI();
    syncCloud(true);
  }
}

const defaultSave = {
  cash: 1000,
  staked: 0,
  lastTick: Date.now(),
  refs: 0,
  invitedBy: null,
  owned: {},
  lastDaily: 0,
  streak: 0,
  casesOpened: 0,
  casesDate: "",
  walletBonus: false
};

let save = JSON.parse(localStorage.getItem("millionaire_v6")) || defaultSave;
if (!save.owned) save.owned = {};
if (save.lastDaily === undefined) save.lastDaily = 0;
if (save.streak === undefined) save.streak = 0;
if (save.casesOpened === undefined) save.casesOpened = 0;
if (save.casesDate === undefined) save.casesDate = "";
if (save.walletBonus === undefined) save.walletBonus = false;

async function checkReferral() {
  if (startParam.startsWith("ref_") && !save.invitedBy) {
    const refId = startParam.replace("ref_", "");
    if (refId && refId !== userId) {
      save.invitedBy = refId;
      save.cash += 5000;
      persist();
      updateScreen();
      if (db) {
        try {
          await db.collection("players").doc(refId).set({
            pendingRefs: firebase.firestore.FieldValue.increment(1)
          }, { merge: true });
        } catch (e) {}
      }
    }
  }
}
setTimeout(checkReferral, 800);

const catalog = [
  { id: "iphone", name: "iPhone 18 Pro Max", basePrice: 1500, yieldSec: 0.003, img: "image/iphone.png", tag: "Статус • +$0.003/сек" },
  { id: "usdt_node", name: "VIP Пул USDT", basePrice: 3500, yieldSec: 0.008, img: "image/usdt.png", tag: "Стейкинг • +$0.008/сек" },
  { id: "nft_punk", name: "Редкая NFT #042", basePrice: 10000, yieldSec: 0.025, emoji: "👾", tag: "NFT • +$0.025/сек" },
  { id: "flat", name: "Студия под сдачу", basePrice: 35000, yieldSec: 0.10, emoji: "🏢", tag: "Недвижимость • +$0.10/сек" },
  { id: "car", name: "Спорткар GT", basePrice: 90000, yieldSec: 0.30, emoji: "🏎️", tag: "Люкс • +$0.30/сек" },
  { id: "villa", name: "Вилла у океана", basePrice: 350000, yieldSec: 1.40, emoji: "🏝️", tag: "Недвижимость • +$1.40/сек" }
];

const fallbackBots = [
  { id: "b1", name: "Alexander V.", tag: "Кри
