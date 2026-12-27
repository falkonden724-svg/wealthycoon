const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  if (tg.requestFullscreen) {
    try { tg.requestFullscreen(); } catch (e) {}
  }
}

let userName = "Инвестор";
let userId = localStorage.getItem("my_tg_id") || ("u_" + Math.floor(100000 + Math.random() * 900000));
let startParam = "";

function syncTelegramUser() {
  const app = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (!app || !app.initDataUnsafe) return;
  if (app.initDataUnsafe.user) {
    const u = app.initDataUnsafe.user;
    userId = String(u.id);
    localStorage.setItem("my_tg_id", userId);
    const fullName = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
    if (fullName) userName = fullName;
    else if (u.username) userName = "@" + u.username;
    document.getElementById("uName").textContent = userName;
    document.getElementById("uAvatar").textContent = userName.charAt(0).toUpperCase();
  }
  if (app.initDataUnsafe.start_param) {
    startParam = String(app.initDataUnsafe.start_param);
  }
}

syncTelegramUser();
setTimeout(syncTelegramUser, 400);

const defaultSave = {
  cash: 1000,
  staked: 0,
  lastTick: Date.now(),
  refs: 0,
  invitedBy: null,
  owned: {}
};

let save = JSON.parse(localStorage.getItem("millionaire_v6")) || defaultSave;

if (startParam.startsWith("ref_") && !save.invitedBy) {
  const refId = startParam.replace("ref_", "");
  if (refId && refId !== userId) {
    save.invitedBy = refId;
    save.cash += 5000;
    localStorage.setItem("millionaire_v6", JSON.stringify(save));
  }
}

const catalog = [
  { id: "iphone", name: "iPhone 18 Pro Max", basePrice: 1500, yieldSec: 0.003, img: "iphone.png .PNG", tag: "Статус • +$0.003/сек" },
  { id: "usdt_node", name: "VIP Пул USDT", basePrice: 3500, yieldSec: 0.008, img: "usdt.png .JPG", tag: "Стейкинг • +$0.008/сек" },
  { id: "nft_punk", name: "Редкая NFT #042", basePrice: 10000, yieldSec: 0.025, emoji: "👾", tag: "NFT • +$0.025/сек" },
  { id: "flat", name: "Студия под сдачу", basePrice: 35000, yieldSec: 0.10, emoji: "🏢", tag: "Недвижимость • +$0.10/сек" },
  { id: "car", name: "Спорткар GT", basePrice: 90000, yieldSec: 0.30, emoji: "🏎️", tag: "Люкс • +$0.30/сек" },
  { id: "villa", name: "Вилла у океана", basePrice: 350000, yieldSec: 1.40, emoji: "🏝️", tag: "Недвижимость • +$1.40/сек" }
];

const worldTop = [
  { name: "Alexander V.", tag: "Крипто-магнат", total: 2450000 },
  { name: "Dmitry_TON", tag: "Владелец вилл", total: 1180000 },
  { name: "Artem K.", tag: "Инвестор 10% APY", total: 640000 },
  { name: "Maxim", tag: "Коллекционер NFT", total: 310000 },
  { name: "Elena R.", tag: "Рантье", total: 145000 },
  { name: "Vladislav", tag: "Стратег", total: 68000 },
  { name: "Nikita", tag: "Инвестор", total: 24000 },
  { name: "Sergey", tag: "Новичок", total: 6500 },
  { name: "Kirill", tag: "Старт", total: 2200 }
];

function fmt(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtInt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

function getItemPrice(item) {
  const count = save.owned[item.id] || 0;
  return Math.round(item.basePrice * Math.pow(1.25, count));
}

function getAssetsIncomeSec() {
  return catalog.reduce((s, it) => s + it.yieldSec * (save.owned[it.id] || 0), 0);
}

function getStakingIncomeSec() {
  return save.staked * 0.000001;
}

function getTotalNetWorth() {
  let assetsVal = 0;
  for (const it of catalog) {
    assetsVal += it.basePrice * (save.owned[it.id] || 0);
  }
  return save.cash + save.staked + assetsVal;
}

function persist() {
  save.lastTick = Date.now();
  localStorage.setItem("millionaire_v6", JSON.stringify(save));
}

const elapsedSec = Math.min(28800, Math.max(0, (Date.now() - save.lastTick) / 1000));
if (elapsedSec > 5) {
  save.staked += getStakingIncomeSec() * elapsedSec;
  save.cash += getAssetsIncomeSec() * elapsedSec;
}

function goTab(id, btn) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nbtn").forEach(b => b.classList.remove("active"));
  document.getElementById("p-" + id).classList.add("active");
  btn.classList.add("active");
  if (id === "market") renderMarket();
  if (id === "top") renderTop();
}

function stakeUSDT(amount) { if (save.cash < amount) return; save.cash -= amount; save.staked += amount; persist(); updateScreen(); }
function stakeAll() { if (save.cash < 1) return; save.staked += save.cash; save.cash = 0; persist(); updateScreen(); }
function withdrawStaking() { if (save.staked <= 0) return; save.cash += save.staked; save.staked = 0; persist(); updateScreen(); }

function buyItem(id) {
  const item = catalog.find(x => x.id === id);
  if (!item) return;
  const price = getItemPrice(item);
  if (save.cash < price) return;
  save.cash -= price;
  save.owned[id] = (save.owned[id] || 0) + 1;
  if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
  persist();
  renderMarket();
  updateScreen();
}

function renderMarket() {
  document.getElementById("marketGrid").innerHTML = catalog.map(item => {
    const cnt = save.owned[item.id] || 0;
    const price = getItemPrice(item);
    const can = save.cash >= price;
    const visual = item.img ? `<img src="${item.img}" class="m-img" alt="${item.name}" />` : `<div class="m-emoji">${item.emoji}</div>`;
    return `<div class="m-item"><div>${visual}<div class="m-name">${item.name} ${cnt > 0 ? `(${cnt})` : ""}</div><div class="m-yield">${item.tag}</div></div><button class="m-buy" ${can ? "" : "disabled"} onclick="buyItem('${item.id}')">Купить ${fmtInt(price)}</button></div>`;
  }).join("");
}

function renderTop() {
  const list = [...worldTop.map(x => ({ ...x, isMe: false })), { name: userName + " (Ты)", tag: "Твой капитал", total: getTotalNetWorth(), isMe: true }].sort((a, b) => b.total - a.total);
  document.getElementById("myPlace").textContent = `Место #${list.findIndex(x => x.isMe) + 1}`;
  document.getElementById("lbContainer").innerHTML = list.map((p, idx) => {
    const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
    return `<div class="lb-item ${p.isMe ? "me" : ""}"><div class="lb-l"><div class="lb-num">${medal}</div><div><div class="lb-n">${p.name}</div><div class="lb-t">${p.tag}</div></div></div><div class="lb-c">${fmtInt(p.total)}</div></div>`;
  }).join("");
}

function shareGame() {
  const botUrl = "https://" + "t.me/SimulyatorMillionera_bot?startapp=ref_" + userId;
  const shareText = "Заходи в Симулятор Миллионера по моей ссылке и получи +$5,000 на старт!";
  const tgShare = "https://" + "t.me/share/url?url=" + encodeURIComponent(botUrl) + "&text=" + encodeURIComponent(shareText);
  if (tg && tg.openTelegramLink) {
    tg.openTelegramLink(tgShare);
  } else {
    window.open(tgShare, "_blank");
  }
}

function updateScreen() {
  document.getElementById("cashVal").textContent = fmt(save.cash);
  document.getElementById("stakedVal").textContent = `🔒 В стейкинге: ${fmt(save.staked)}`;
  const totalSec = getStakingIncomeSec() + getAssetsIncomeSec();
  document.getElementById("incomeRateVal").textContent = `⚡ +$${totalSec.toFixed(4)} / сек`;
  document.getElementById("st100").disabled = save.cash < 100;
  document.getElementById("st500").disabled = save.cash < 500;
  document.getElementById("stAll").disabled = save.cash < 1;
  document.getElementById("claimBtn").textContent = `Забрать из пула (${fmt(save.staked)})`;
  if ((save.owned["iphone"] || 0) > 0) document.getElementById("iphoneStatus").textContent = `КУПЛЕНО: ${save.owned["iphone"]} ШТ. ✅`;
  const nw = getTotalNetWorth();
  document.getElementById("rankLabel").textContent = nw < 3000 ? "🌱 Новичок" : nw < 20000 ? "⚡ Инвестор" : nw < 100000 ? "🧠 Стратег" : nw < 1000000 ? "💎 Магнат" : "👑 Миллионер";
  document.getElementById("refInfo").textContent = `Твоя ссылка привязана к ID ${userId} • Друзей: ${save.refs}`;
}

setInterval(() => {
  const sInc = getStakingIncomeSec(), aInc = getAssetsIncomeSec();
  if (sInc > 0 || aInc > 0) {
    save.staked += sInc;
    save.cash += aInc;
    persist();
    updateScreen();
  }
}, 1000);

updateScreen();
