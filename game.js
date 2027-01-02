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
  crypto: {},
  lastDaily: 0,
  streak: 0,
  casesOpened: 0,
  casesDate: "",
  walletBonus: false
};

let save = JSON.parse(localStorage.getItem("millionaire_v6")) || defaultSave;
if (!save.owned) save.owned = {};
if (!save.crypto) save.crypto = {};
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
  { id: "iphone", name: "iPhone 18 Pro Max", basePrice: 1500, yieldSec: 0.003, img: "image/iphone.png", tag: "Статус • +$0.003/сек", group: "items" },
  { id: "usdt_node", name: "VIP Пул USDT", basePrice: 3500, yieldSec: 0.008, img: "image/usdt.png", tag: "Стейкинг • +$0.008/сек", group: "items" },
  { id: "nft_punk", name: "Редкая NFT #042", basePrice: 10000, yieldSec: 0.025, emoji: "👾", tag: "NFT • +$0.025/сек", group: "items" },
  { id: "flat", name: "Студия под сдачу", basePrice: 35000, yieldSec: 0.10, emoji: "🏢", tag: "Недвижимость • +$0.10/сек", group: "realty" },
  { id: "villa", name: "Вилла у океана", basePrice: 350000, yieldSec: 1.40, emoji: "🏝️", tag: "Недвижимость • +$1.40/сек", group: "realty" }
];

const cryptoList = [
  { id: "gram", name: "Gram", ticker: "GRAM", price: 0.671, apy: 13.7, color: "#38bdf8", img: "image/gram.png" },
  { id: "btc", name: "Bitcoin", ticker: "BTC", price: 46914.33, apy: 1.5, color: "#f7931a", img: "image/btc.png" },
  { id: "xaut", name: "Золото", ticker: "XAUT", price: 3544.21, apy: 1.0, color: "#d4af37", img: "image/xaut.png" },
  { id: "eth", name: "Ethereum", ticker: "ETH", price: 1524.30, apy: 4.37, color: "#627eea", img: "image/eth.png" },
  { id: "trx", name: "TRON", ticker: "TRX", price: 0.283, apy: 13.7, color: "#ff0013", img: "image/trx.png" },
  { id: "sol", name: "Solana", ticker: "SOL", price: 57.41, apy: 4.8, color: "#9945ff", img: "image/sol.png" },
  { id: "lit", name: "Lighter", ticker: "LIT", price: 2.314, apy: 1.0, color: "#9ca3af", img: "image/lit.png" },
  { id: "adi", name: "ADI", ticker: "ADI", price: 6.83, apy: 1.0, color: "#6366f1", img: "image/adi.png" },
  { id: "tac", name: "TAC", ticker: "TAC", price: 0.000274, apy: 1.0, color: "#a855f7", img: "image/tac.png" },
  { id: "mon", name: "Monad", ticker: "MON", price: 0.00867, apy: 13.51, color: "#8b5cf6", img: "image/mon.png" }
];

const fallbackBots = [
  { id: "b1", name: "Alexander V.", tag: "Крипто-магнат", total: 2450000, refs: 12 },
  { id: "b2", name: "Dmitry_TON", tag: "Владелец вилл", total: 1180000, refs: 8 },
  { id: "b3", name: "Artem K.", tag: "Инвестор 10% APY", total: 640000, refs: 5 },
  { id: "b4", name: "Maxim", tag: "Коллекционер NFT", total: 310000, refs: 3 },
  { id: "b5", name: "Elena R.", tag: "Рантье", total: 145000, refs: 2 },
  { id: "b6", name: "Vladislav", tag: "Стратег", total: 68000, refs: 1 },
  { id: "b7", name: "Nikita", tag: "Инвестор", total: 24000, refs: 0 },
  { id: "b8", name: "Sergey", tag: "Новичок", total: 6500, refs: 0 },
  { id: "b9", name: "Kirill", tag: "Старт", total: 2200, refs: 0 }
];

function fmt(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtInt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
function getItemPrice(item) { return Math.round(item.basePrice * Math.pow(1.25, save.owned[item.id] || 0)); }
function getAssetsIncomeSec() { return catalog.reduce((s, it) => s + it.yieldSec * (save.owned[it.id] || 0), 0); }
function getStakingIncomeSec() { return save.staked * 0.000001; }
function getCryptoIncomeSec() {
  let total = 0;
  for (const c of cryptoList) {
    const qty = save.crypto[c.id] || 0;
    if (qty > 0 && c.apy > 0) {
      total += qty * c.price * (c.apy / 100 / 365 / 86400);
    }
  }
  return total;
}

function getCryptoValue() {
  let total = 0;
  for (const c of cryptoList) {
    total += (save.crypto[c.id] || 0) * c.price;
  }
  return total;
}

function getTotalNetWorth() {
  let assetsVal = 0;
  for (const it of catalog) assetsVal += it.basePrice * (save.owned[it.id] || 0);
  return save.cash + save.staked + assetsVal + getCryptoValue();
}

function persist() {
  save.lastTick = Date.now();
  localStorage.setItem("millionaire_v6", JSON.stringify(save));
}

const elapsedSec = Math.min(28800, Math.max(0, (Date.now() - save.lastTick) / 1000));
if (elapsedSec > 5) {
  save.staked += getStakingIncomeSec() * elapsedSec;
  save.cash += getAssetsIncomeSec() * elapsedSec;
  save.cash += getCryptoIncomeSec() * elapsedSec;
}

let lastCloudSync = 0;
async function syncCloud(force = false) {
  if (!db) return;
  const now = Date.now();
  if (!force && now - lastCloudSync < 5000) return;
  lastCloudSync = now;
  try {
    const docRef = db.collection("players").doc(userId);
    const snap = await docRef.get();
    if (snap.exists) {
      const data = snap.data();
      const pending = Number(data.pendingRefs || 0);
      if (pending > 0) {
        save.cash += pending * 100000;
        save.refs = (save.refs || 0) + pending;
        persist();
        updateScreen();
        await docRef.update({ pendingRefs: 0 });
      }
      if (data.save && typeof data.save === "object") {
        const cloud = data.save;
        if ((cloud.lastTick || 0) > (save.lastTick || 0)) {
          save = Object.assign({}, defaultSave, cloud);
          if (!save.owned) save.owned = {};
          if (!save.crypto) save.crypto = {};
          persist();
          updateScreen();
        }
      }
    }
    await docRef.set({
      name: userName,
      total: Math.round(getTotalNetWorth()),
      refs: save.refs || 0,
      save: save,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  } catch (e) {}
}

async function forceLoadCloud() {
  if (!db) return;
  try {
    const docRef = db.collection("players").doc(userId);
    const snap = await docRef.get();
    if (snap.exists) {
      const data = snap.data();
      if (data.save && typeof data.save === "object") {
        save = Object.assign({}, defaultSave, data.save);
        if (!save.owned) save.owned = {};
        if (!save.crypto) save.crypto = {};
        persist();
        updateScreen();
      }
    }
  } catch (e) {}
}

function goTab(id, btn) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nbtn").forEach(b => b.classList.remove("active"));
  document.getElementById("p-" + id).classList.add("active");
  btn.classList.add("active");
  if (id === "assets") {
    renderCrypto();
    renderMarketGroup("realty", "realtyGrid");
    renderMarketGroup("items", "itemsGrid");
  }
  if (id === "top") renderTop();
}

function switchAssetTab(group, btn) {
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  document.querySelectorAll(".asset-section").forEach(s => s.classList.remove("active"));
  document.getElementById("asset-" + group).classList.add("active");
}

function stakeUSDT(amount) {
  if (save.cash < amount) return;
  save.cash -= amount;
  save.staked += amount;
  persist();
  updateScreen();
  syncCloud(true);
}

function stakeAll() {
  if (save.cash < 1) return;
  save.staked += save.cash;
  save.cash = 0;
  persist();
  updateScreen();
  syncCloud(true);
}

function withdrawStaking() {
  if (save.staked <= 0) return;
  save.cash += save.staked;
  save.staked = 0;
  persist();
  updateScreen();
  syncCloud(true);
}

function buyItem(id) {
  const item = catalog.find(x => x.id === id);
  if (!item) return;
  const price = getItemPrice(item);
  if (save.cash < price) return;
  save.cash -= price;
  save.owned[id] = (save.owned[id] || 0) + 1;
  if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
  persist();
  renderMarketGroup(item.group, item.group === "realty" ? "realtyGrid" : "itemsGrid");
  updateScreen();
  syncCloud(true);
}

function renderMarketGroup(group, gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  grid.innerHTML = catalog.filter(i => i.group === group).map(item => {
    const cnt = save.owned[item.id] || 0;
    const price = getItemPrice(item);
    const can = save.cash >= price;
    const visual = item.img ? `<img src="${item.img}" class="m-img" alt="${item.name}" />` : `<div class="m-emoji">${item.emoji}</div>`;
    return `<div class="m-item"><div>${visual}<div class="m-name">${item.name} ${cnt > 0 ? `(${cnt})` : ""}</div><div class="m-yield">${item.tag}</div></div><button class="m-buy" ${can ? "" : "disabled"} onclick="buyItem('${item.id}')">Купить ${fmtInt(price)}</button></div>`;
  }).join("");
}

function renderCrypto() {
  document.getElementById("cryptoList").innerHTML = cryptoList.map(c => {
    const qty = save.crypto[c.id] || 0;
    const change = c.change || 0;
    const changeClass = change >= 0 ? "up" : "down";
    const changeText = change >= 0 ? `▲ ${change.toFixed(2)}%` : `▼ ${Math.abs(change).toFixed(2)}%`;
    const iconHtml = c.img
      ? `<img src="${c.img}" onerror="this.style.display='none';this.parentElement.innerHTML='${c.ticker[0]}';" />`
      : c.ticker[0];
    return `<div class="crypto-item">
      <div class="crypto-left">
        <div class="crypto-icon" style="background:${c.img ? 'transparent' : c.color};">${iconHtml}</div>
        <div>
          <div class="crypto-name">${c.name}</div>
          <div class="crypto-ticker">${c.ticker} • ${c.apy}% годовых</div>
        </div>
      </div>
      <div class="crypto-right">
        <div class="crypto-price">$${c.price < 1 ? c.price.toFixed(5) : c.price.toLocaleString("en-US", {maximumFractionDigits:2})}</div>
        <div class="crypto-change ${changeClass}">${changeText}</div>
        <div class="crypto-apy">${qty > 0 ? `У тебя: ${qty} шт.` : ""}</div>
        <button class="crypto-chart-btn" onclick="openCryptoModal('${c.id}')">📈 График</button>
      </div>
    </div>`;
  }).join("");
}

setInterval(() => {
  for (const c of cryptoList) {
    const change = (Math.random() - 0.5) * 5;
    c.price = c.price * (1 + change / 100);
    c.change = change;
  }
  if (document.getElementById("p-assets").classList.contains("active")) {
    renderCrypto();
  }
}, 3000);

let currentCryptoId = null;

function openCryptoModal(id) {
  currentCryptoId = id;
  const c = cryptoList.find(x => x.id === id);
  if (!c) return;
  const qty = save.crypto[id] || 0;
  document.getElementById("cryptoModalTitle").textContent = c.name + " (" + c.ticker + ")";
  document.getElementById("cryptoModalPrice").textContent = "Цена: $" + (c.price < 1 ? c.price.toFixed(5) : c.price.toLocaleString("en-US", {maximumFractionDigits:2}));
  document.getElementById("cryptoModalOwn").textContent = "У тебя: " + qty + " шт.";
  document.getElementById("cryptoBuyInput").value = "";
  document.getElementById("cryptoModal").classList.add("show");
  drawCryptoChart(id);
  if (window._cryptoChartInterval) clearInterval(window._cryptoChartInterval);
  window._cryptoChartInterval = setInterval(() => {
    if (document.getElementById("cryptoModal").classList.contains("show")) {
      drawCryptoChart(id);
    }
  }, 3000);
}

function closeCryptoModal() {
  document.getElementById("cryptoModal").classList.remove("show");
  if (window._cryptoChartInterval) clearInterval(window._cryptoChartInterval);
}

function drawCryptoChart(id) {
  const c = cryptoList.find(x => x.id === id);
  if (!c) return;
  const box = document.getElementById("cryptoChart");
  if (!c.history) c.history = [];
  c.history.push(c.price);
  if (c.history.length > 24) c.history.shift();
  const candles = c.history.map((p, i) => {
    const open = i === 0 ? p : c.history[i - 1];
    const close = p;
    return { open, close, high: Math.max(open, close) * 1.01, low: Math.min(open, close) * 0.99 };
  });
  const max = Math.max(...candles.map(k => k.high));
  const min = Math.min(...candles.map(k => k.low));
  const w = 340;
  const h = 200;
  const step = w / candles.length;
  let svg = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">`;
  candles.forEach((k, i) => {
    const x = i * step + step / 2;
    const yHigh = h - ((k.high - min) / (max - min || 1)) * (h - 20) - 10;
    const yLow = h - ((k.low - min) / (max - min || 1)) * (h - 20) - 10;
    const yOpen = h - ((k.open - min) / (max - min || 1)) * (h - 20) - 10;
    const yClose = h - ((k.close - min) / (max - min || 1)) * (h - 20) - 10;
    const color = k.close >= k.open ? "#00e676" : "#ef4444";
    const bodyTop = Math.min(yOpen, yClose);
    const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));
    svg += `<line x1="${x}" y1="${yHigh}" x2="${x}" y2="${yLow}" stroke="${color}" stroke-width="1.2"/>`;
    svg += `<rect x="${x - step * 0.3}" y="${bodyTop}" width="${step * 0.6}" height="${bodyHeight}" fill="${color}" rx="1"/>`;
  });
  svg += `</svg>`;
  box.innerHTML = svg;
}

function buyCryptoFromModal() {
  const id = currentCryptoId;
  const c = cryptoList.find(x => x.id === id);
  if (!c) return;
  const qty = parseInt(document.getElementById("cryptoBuyInput").value, 10);
  if (!qty || qty <= 0) return;
  const cost = qty * c.price;
  if (save.cash < cost) return;
  save.cash -= cost;
  save.crypto[id] = (save.crypto[id] || 0) + qty;
  persist();
  closeCryptoModal();
  renderCrypto();
  updateScreen();
  syncCloud(true);
}

function sellCryptoFromModal() {
  const id = currentCryptoId;
  const c = cryptoList.find(x => x.id === id);
  if (!c) return;
  const qty = parseInt(document.getElementById("cryptoBuyInput").value, 10);
  const owned = save.crypto[id] || 0;
  if (!qty || qty <= 0 || qty > owned) return;
  save.crypto[id] = owned - qty;
  save.cash += qty * c.price;
  persist();
  closeCryptoModal();
  renderCrypto();
  updateScreen();
  syncCloud(true);
}

async function renderTop() {
  const box = document.getElementById("lbContainer");
  box.innerHTML = `<div style="text-align:center;color:var(--muted);padding:20px;">Загрузка мирового рейтинга...</div>`;
  await syncCloud(true);

  let realPlayers = [];
  if (db) {
    try {
      const snap = await db.collection("players").orderBy("total", "desc").limit(50).get();
      snap.forEach(doc => {
        const d = doc.data();
        if (doc.id !== userId && d.name && d.total) {
          realPlayers.push({
            id: doc.id,
            name: d.name,
            tag: "Игрок Telegram",
            total: Number(d.total),
            refs: Number(d.refs || 0),
            isMe: false
          });
        }
      });
    } catch (e) {}
  }

  const useBots = realPlayers.length < 5;
  const combined = [
    ...realPlayers,
    ...(useBots ? fallbackBots.map(b => ({ ...b, isMe: false })) : []),
    {
      id: userId,
      name: userName + " (Ты)",
      tag: "Твой капитал",
      total: getTotalNetWorth(),
      refs: save.refs || 0,
      isMe: true
    }
  ].sort((a, b) => b.total - a.total);

  const pos = combined.findIndex(x => x.isMe) + 1;
  document.getElementById("myPlace").textContent = `Место #${pos}`;

  box.innerHTML = combined.slice(0, 30).map((p, idx) => {
    const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
    const refText = p.refs > 0 ? ` · 🤝 ${p.refs}` : "";
    return `<div class="lb-item ${p.isMe ? "me" : ""}"><div class="lb-l"><div class="lb-num">${medal}</div><div><div class="lb-n">${p.name}</div><div class="lb-t">${p.tag}${refText}</div></div></div><div class="lb-c">${fmtInt(p.total)}</div></div>`;
  }).join("");
}

function shareGame() {
  const botUrl = "https://" + "t.me/SimulyatorMillionera_bot?startapp=ref_" + userId;
  const shareText = "Заходи в Симулятор Миллионера по моей ссылке и получи +$5,000 на старт!";
  const tgShare = "https://" + "t.me/share/url?url=" + encodeURIComponent(botUrl) + "&text=" + encodeURIComponent(shareText);
  if (tg && tg.openTelegramLink) tg.openTelegramLink(tgShare);
  else window.open(tgShare, "_blank");
}

function claimDaily() {
  const today = new Date().toDateString();
  if (save.lastDaily === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (save.lastDaily === yesterday) {
    save.streak = Math.min(save.streak + 1, 7);
  } else {
    save.streak = 1;
  }
  save.lastDaily = today;
  const rewards = [1000, 1000, 1000, 1000, 1000, 1000, 10000];
  const reward = rewards[save.streak - 1] || 10000;
  save.cash += reward;
  persist();
  updateScreen();
  syncCloud(true);
}

function updateDailyUI() {
  const card = document.getElementById("dailyCard");
  const today = new Date().toDateString();
  const can = save.lastDaily !== today;
  card.style.display = "block";
  const rewards = [1000, 1000, 1000, 1000, 1000, 1000, 10000];
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const nextStreak = save.lastDaily === yesterday ? Math.min(save.streak + 1, 7) : 1;
  const reward = rewards[nextStreak - 1] || 10000;
  document.getElementById("dailyStreak").textContent = `День ${nextStreak} • ${fmtInt(reward)}`;
  document.getElementById("dailyBtn").textContent = can ? `Забрать ${fmtInt(reward)}` : "Уже получено сегодня";
  document.getElementById("dailyBtn").disabled = !can;
}

function openWallet(e) {
  if (e) e.preventDefault();
  const walletUrl = "https://t.me/walt/start?startapp=ref-3-et83Xh4mt44";
  if (tg && tg.openTelegramLink) {
    tg.openTelegramLink(walletUrl);
  } else {
    window.open(walletUrl, "_blank");
  }
  if (!save.walletBonus) {
    save.walletBonus = true;
    save.cash += 200000;
    persist();
    updateScreen();
    syncCloud(true);
    const promo = document.getElementById("walletPromo");
    if (promo) promo.style.display = "none";
  }
}

const casePrizes = [1000, 4000, 10000, 50000, 200000];
const caseWeights = [60, 25, 12, 2.5, 0.5];

function pickCasePrize() {
  const total = caseWeights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < casePrizes.length; i++) {
    r -= caseWeights[i];
    if (r <= 0) return casePrizes[i];
  }
  return casePrizes[0];
}

let caseAnimating = false;

function buildRoulette(winPrize) {
  const strip = document.getElementById("rouletteStrip");
  const wrap = strip.parentElement;
  const winIndex = 43;
  const itemWidth = 110;
  const items = [];
  for (let i = 0; i < 50; i++) {
    items.push(casePrizes[Math.floor(Math.random() * casePrizes.length)]);
  }
  items[winIndex] = winPrize;
  strip.innerHTML = items.map((p, i) => `<div class="r-item" data-i="${i}">${fmtInt(p)}</div>`).join("");
  strip.style.transition = "none";
  strip.style.transform = "translateX(0)";
  strip.querySelectorAll(".r-item.win").forEach(el => el.classList.remove("win"));

  setTimeout(() => {
    const wrapWidth = wrap.clientWidth;
    const centerOffset = wrapWidth / 2;
    const target = -(winIndex * itemWidth) - (100 / 2) + centerOffset;
    strip.style.transition = "transform 4.5s cubic-bezier(0.12, 0.8, 0.2, 1)";
    strip.style.transform = `translateX(${target}px)`;
  }, 50);
}

function showWinEffects(prize) {
  const strip = document.getElementById("rouletteStrip");
  const winEl = strip.querySelector('.r-item[data-i="43"]');
  if (winEl) winEl.classList.add("win");
  const burst = document.getElementById("winBurst");
  burst.classList.remove("show");
  void burst.offsetWidth;
  burst.classList.add("show");
  const res = document.getElementById("caseResult");
  res.textContent = `🎉 ВЫИГРЫШ: ${fmtInt(prize)}!`;
  res.classList.add("win");
  if (tg && tg.HapticFeedback) {
    tg.HapticFeedback.notificationOccurred("success");
  }
}

function openCase() {
  if (caseAnimating) return;
  const today = new Date().toDateString();
  if (save.casesDate !== today) {
    save.casesDate = today;
    save.casesOpened = 0;
  }
  if (save.casesOpened >= 1000) {
    document.getElementById("caseResult").textContent = "Лимит 1000 кейсов в день. Приходи завтра!";
    return;
  }
  if (save.cash < 5000) {
    document.getElementById("caseResult").textContent = "Недостаточно средств ($5,000).";
    return;
  }

  caseAnimating = true;
  document.getElementById("caseBtn").disabled = true;
  const res = document.getElementById("caseResult");
  res.textContent = "Крутим...";
  res.classList.remove("win");
  save.cash -= 5000;
  save.casesOpened++;
  const prize = pickCasePrize();
  persist();
  updateScreen();
  syncCloud(true);
  buildRoulette(prize);

  setTimeout(() => {
    save.cash += prize;
    persist();
    updateScreen();
    syncCloud(true);
    showWinEffects(prize);
    document.getElementById("caseLeft").textContent = `Осталось кейсов сегодня: ${1000 - save.casesOpened}`;
    document.getElementById("caseBtn").disabled = false;
    caseAnimating = false;
  }, 4600);
}

function updateScreen() {
  document.getElementById("cashVal").textContent = fmt(save.cash);
  document.getElementById("stakedVal").textContent = `🔒 В стейкинге: ${fmt(save.staked)}`;
  const totalSec = getStakingIncomeSec() + getAssetsIncomeSec() + getCryptoIncomeSec();
  document.getElementById("incomeRateVal").textContent = `⚡ +$${totalSec.toFixed(4)} / сек`;
  document.getElementById("st100").disabled = save.cash < 100;
  document.getElementById("st500").disabled = save.cash < 500;
  document.getElementById("stAll").disabled = save.cash < 1;
  document.getElementById("claimBtn").textContent = `Забрать из пула (${fmt(save.staked)})`;
  if ((save.owned["iphone"] || 0) > 0) {
    document.getElementById("iphoneStatus").textContent = `КУПЛЕНО: ${save.owned["iphone"]} ШТ. ✅`;
  }
  const nw = getTotalNetWorth();
  document.getElementById("rankLabel").textContent =
    nw < 3000 ? "🌱 Новичок" :
    nw < 20000 ? "⚡ Инвестор" :
    nw < 100000 ? "🧠 Стратег" :
    nw < 1000000 ? "💎 Магнат" : "👑 Миллионер";
  document.getElementById("refInfo").textContent = `Приглашено друзей: ${save.refs || 0}`;
  updateDailyUI();
  const promo = document.getElementById("walletPromo");
  if (promo) promo.style.display = save.walletBonus ? "none" : "block";
  const today = new Date().toDateString();
  if (save.casesDate !== today) {
    document.getElementById("caseLeft").textContent = "Осталось кейсов сегодня: 1000";
  } else {
    document.getElementById("caseLeft").textContent = `Осталось кейсов сегодня: ${Math.max(0, 1000 - save.casesOpened)}`;
  }
}

setInterval(() => {
  const sInc = getStakingIncomeSec(), aInc = getAssetsIncomeSec(), cInc = getCryptoIncomeSec();
  if (sInc > 0 || aInc > 0 || cInc > 0) {
    save.staked += sInc;
    save.cash += aInc + cInc;
    persist();
    updateScreen();
    syncCloud(false);
  }
}, 1000);

updateScreen();
setTimeout(async () => {
  await forceLoadCloud();
  syncCloud(true);
}, 1200);
