const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  if (tg.requestFullscreen) {
    try { tg.requestFullscreen(); } catch (e) {}
  }
}

let userName = "Инвестор";
if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
  const u = tg.initDataUnsafe.user;
  const fn = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
  if (fn) userName = fn;
  else if (u.username) userName = "@" + u.username;
}
document.getElementById("uName").textContent = userName;
document.getElementById("uAvatar").textContent = userName.charAt(0).toUpperCase();

const defaultSave = { cash: 1000, staked: 0, lastTick: Date.now(), refs: 0, owned: {} };
let save = JSON.parse(localStorage.getItem("millionaire_v4")) || defaultSave;

// Сбалансированная экономика (доход в секунду, чтобы игра держала интерес)
const catalog = [
  { id: "iphone", name: "iPhone 18 Pro Max", price: 1500, yieldSec: 0.25, img: "iphone.png .PNG", tag: "Статус • +$0.25/сек" },
  { id: "usdt_node", name: "VIP Пул USDT", price: 3500, yieldSec: 0.70, img: "usdt.png .JPG", tag: "Стейкинг • +$0.70/сек" },
  { id: "nft_punk", name: "Редкая NFT #042", price: 10000, yieldSec: 2.20, emoji: "👾", tag: "NFT • +$2.20/сек" },
  { id: "flat", name: "Студия под сдачу", price: 35000, yieldSec: 8.50, emoji: "🏢", tag: "Недвижимость • +$8.50/сек" },
  { id: "car", name: "Спорткар GT", price: 90000, yieldSec: 22.0, emoji: "🏎️", tag: "Люкс • +$22/сек" },
  { id: "villa", name: "Вилла у океана", price: 350000, yieldSec: 95.0, emoji: "🏝️", tag: "Недвижимость • +$95/сек" }
];

const worldTop = [
  { name: "Alexander V.", tag: "Крипто-магнат", total: 2450000 },
  { name: "Dmitry_TON", tag: "Владелец вилл", total: 1180000 },
  { name: "Artem K.", tag: "Инвестор 20% APY", total: 640000 },
  { name: "Maxim", tag: "Коллекционер NFT", total: 310000 },
  { name: "Elena R.", tag: "Рантье", total: 145000 },
  { name: "Vladislav", tag: "Стратег", total: 68000 },
  { name: "Nikita", tag: "Инвестор", total: 24000 },
  { name: "Sergey", tag: "Новичок", total: 6500 },
  { name: "Kirill", tag: "Старт", total: 2200 }
];

function fmt(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtInt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
function getAssetsIncomeSec() { return catalog.reduce((s, it) => s + it.yieldSec * (save.owned[it.id] || 0), 0); }
function getStakingIncomeSec() { return save.staked * 0.0004; }
function getTotalNetWorth() { return save.cash + save.staked + catalog.reduce((s, it) => s + it.price * (save.owned[it.id] || 0), 0); }
function persist() { save.lastTick = Date.now(); localStorage.setItem("millionaire_v4", JSON.stringify(save)); }

const elapsedSec = Math.min(14400, Math.max(0, (Date.now() - save.lastTick) / 1000));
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
  if (!item || save.cash < item.price) return;
  save.cash -= item.price;
  save.owned[id] = (save.owned[id] || 0) + 1;
  persist();
  renderMarket();
  updateScreen();
}

function renderMarket() {
  document.getElementById("marketGrid").innerHTML = catalog.map(item => {
    const cnt = save.owned[item.id] || 0;
    const can = save.cash >= item.price;
    const visual = item.img ? `<img src="${item.img}" class="m-img" alt="${item.name}" />` : `<div class="m-emoji">${item.emoji}</div>`;
    return `<div class="m-item"><div>${visual}<div class="m-name">${item.name} ${cnt > 0 ? `(${cnt})` : ""}</div><div class="m-yield">${item.tag}</div></div><button class="m-buy" ${can ? "" : "disabled"} onclick="buyItem('${item.id}')">Купить ${fmtInt(item.price)}</button></div>`;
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
  const url = "https://t.me";
  const txt = encodeURIComponent("Заходи в Симулятор Миллионера! Попробуй обойти мой капитал в мировом рейтинге:");
  const link = `https://t.me{encodeURIComponent(url)}&text=${txt}`;
  save.cash += 100000;
  save.refs += 1;
  persist();
  updateScreen();
  if (tg && tg.openTelegramLink) tg.openTelegramLink(link);
  else window.open(link, "_blank");
}

function updateScreen() {
  document.getElementById("cashVal").textContent = fmt(save.cash);
  document.getElementById("stakedVal").textContent = `🔒 В стейкинге: ${fmt(save.staked)}`;
  document.getElementById("incomeRateVal").textContent = `⚡ +${fmt(getStakingIncomeSec() + getAssetsIncomeSec())} / сек`;
  document.getElementById("st100").disabled = save.cash < 100;
  document.getElementById("st500").disabled = save.cash < 500;
  document.getElementById("stAll").disabled = save.cash < 1;
  document.getElementById("claimBtn").textContent = `Забрать из пула (${fmt(save.staked)})`;
  if ((save.owned["iphone"] || 0) > 0) document.getElementById("iphoneStatus").textContent = `КУПЛЕНО: ${save.owned["iphone"]} ШТ. ✅`;
  const nw = getTotalNetWorth();
  document.getElementById("rankLabel").textContent = nw < 3000 ? "🌱 Новичок" : nw < 20000 ? "⚡ Инвестор" : nw < 100000 ? "🧠 Стратег" : nw < 1000000 ? "💎 Магнат" : "👑 Миллионер";
  document.getElementById("refInfo").textContent = `Приглашено друзей: ${save.refs}`;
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
