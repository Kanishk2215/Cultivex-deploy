// soil_moisture.js
// Cultivex – Soil Moisture Frontend Logic
// Updated to use the main backend system integration

const API_BASE = window.API_BASE_URL || "http://localhost:8085";

let zones    = [];
let selected = 0;

function getType(v) {
    if (v <= 30) return "dry";
    if (v <= 50) return "low";
    if (v <= 75) return "good";
    return "wet";
}

const INFO = {
    dry: {
        emoji: "😰",
        title: "Field is Very Dry — Water Now!",
        desc:  "The soil has almost no water. Your crops will suffer. Water immediately.",
        cls:   "dry",
        head:  "🚨 Water your field right now!",
        steps: [
            "Open your water pipe or pump right away",
            "Water the field for at least 1 to 2 hours",
            "Come back and check after 3 hours",
            "If still dry, water again tomorrow morning",
        ],
    },
    low: {
        emoji: "😟",
        title: "Getting Dry — Water Today",
        desc:  "Soil is losing water fast. Your crops are getting stressed. Water today.",
        cls:   "low",
        head:  "⚠️ Water your field today",
        steps: [
            "Water early in the morning — between 6 AM and 8 AM",
            "Water for about 45 minutes to 1 hour",
            "Avoid watering in the hot afternoon sun",
            "Check the field again the next morning",
        ],
    },
    good: {
        emoji: "😊",
        title: "Field is Good — Crops Are Happy!",
        desc:  "Your crops have enough water right now. No need to water today.",
        cls:   "good",
        head:  "✅ Your field is fine — no action needed",
        steps: [
            "No watering needed today",
            "Check the field again tomorrow morning",
            "Watch the leaves — yellow leaves may mean a problem",
            "Your crop is growing well, keep it up!",
        ],
    },
    wet: {
        emoji: "💦",
        title: "Too Much Water — Stop Watering!",
        desc:  "The soil is too wet. Too much water can damage the roots of your crops.",
        cls:   "wet",
        head:  "🛑 Stop watering for now",
        steps: [
            "Do NOT water today or tomorrow",
            "Check that the field is draining properly",
            "Waterlogged soil causes root rot and crop loss",
            "Wait until the level drops below 70% before watering again",
        ],
    },
};

const BAR_COLORS = {
    dry:  "#f87171",
    low:  "#fb923c",
    good: "#38bdf8",
    wet:  "#60a5fa",
};

async function fetchAllZones() {
    try {
        const res  = await fetch(`${API_BASE}/soil/moisture`);
        const data = await res.json();
        if (!data.success) return;

        zones = data.zones.map((z, i) => ({
            id:   i,
            name: z.name,
            crop: "🌾 " + z.crop,
            val:  z.moisture,
        }));

        renderZones();
        renderChart();
        updateMain();
        updateLivePill(true);
    } catch (err) {
        console.error("Could not reach API:", err);
        updateLivePill(false);
    }
}

function renderZones() {
    const el = document.getElementById("zoneList");
    if (!el) return;

    const statusText = {
        dry:  "Dry — Water Now 🚨",
        low:  "Low — Water Today ⚠️",
        good: "Good ✓",
        wet:  "Too Wet 💦",
    };
    const statusCol = {
        dry: "c-red", low: "c-orange", good: "c-green", wet: "c-blue",
    };

    el.innerHTML = zones.map((z, i) => {
        const t = getType(z.val);
        return `
        <div class="zone-row ${i === selected ? "active" : ""}" onclick="selectZone(${i})">
            <div class="zone-top">
                <div>
                    <div class="zone-name">${z.name}</div>
                    <div class="zone-crop">${z.crop}</div>
                </div>
                <div class="zone-pct ${statusCol[t]}">${z.val}%</div>
            </div>
            <div class="zone-track">
                <div class="zone-fill" style="width:${z.val}%;background:${BAR_COLORS[t]}"></div>
            </div>
            <div class="zone-status ${statusCol[t]}">${statusText[t]}</div>
        </div>`;
    }).join("");
}

function renderChart() {
    const el = document.getElementById("chartBars");
    if (!el) return;
    const H = 160;
    let html = "";
    for (let i = 0; i < 24; i += 2) {
        const va = zones[0] ? Math.min(100, Math.max(0, zones[0].val + Math.sin(i * 0.4) * 8)) : 60;
        const vb = zones[1] ? Math.min(100, Math.max(0, zones[1].val + Math.cos(i * 0.3) * 5)) : 35;
        const vc = zones[2] ? Math.min(100, Math.max(0, zones[2].val + Math.sin(i * 0.5) * 7)) : 70;
        const ha = (va / 100) * H;
        const hb = (vb / 100) * H;
        const hc = (vc / 100) * H;
        html += `
        <div class="bar-col">
            <div style="width:100%;display:flex;gap:1px;align-items:flex-end;height:${H}px">
                <div class="bar-block" style="height:${ha.toFixed(0)}px;background:#38bdf8;flex:1" title="Field A: ${va.toFixed(0)}%"></div>
                <div class="bar-block" style="height:${hb.toFixed(0)}px;background:#f87171;flex:1" title="Field B: ${vb.toFixed(0)}%"></div>
                <div class="bar-block" style="height:${hc.toFixed(0)}px;background:#4ade80;flex:1" title="Field C: ${vc.toFixed(0)}%"></div>
            </div>
            <div class="bar-lbl">${String(i).padStart(2, "0")}h</div>
        </div>`;
    }
    el.innerHTML = html;
}

function updateMain() {
    if (!zones.length) return;
    const z    = zones[selected];
    const t    = getType(z.val);
    const info = INFO[t];
    const banner = document.getElementById("statusBanner");
    if (banner) banner.className = "status-banner " + info.cls;
    setText("bannerEmoji", info.emoji);
    setText("bannerTitle", info.title);
    setText("bannerDesc",  info.desc);
    const box = document.getElementById("adviceBox");
    if (box) box.className = "advice-box " + info.cls;
    setText("adviceHead", info.head);
    const stepsEl = document.getElementById("adviceSteps");
    if (stepsEl) {
        stepsEl.innerHTML = info.steps
            .map((s, i) => `<div class="advice-step"><div class="step-num">${i + 1}</div>${s}</div>`)
            .join("");
    }
    const avg  = Math.round(zones.reduce((s, z) => s + z.val, 0) / zones.length);
    const crit = zones.filter(z => z.val <= 50).length;
    const next = zones.slice().sort((a, b) => a.val - b.val)[0];
    setText("avgVal",  avg + "%");
    setText("critVal", crit);
    setText("nextVal", next && next.val <= 50 ? next.name.split("–")[0].trim() : "None");
}

function selectZone(i) {
    selected = i;
    renderZones();
    updateMain();
}

function updateSim(v) {
    v = parseInt(v);
    const t = getType(v);
    const msgs = {
        dry:  { words: "Very dry — water your field immediately!", color: "#f87171" },
        low:  { words: "Getting dry — water your field today",     color: "#fb923c" },
        good: { words: "Soil is just right — no need to water",    color: "#4ade80" },
        wet:  { words: "Too much water — stop watering now",       color: "#38bdf8" },
    };
    const emojis = { dry: "😰", low: "😟", good: "😊", wet: "💦" };
    setText("simEmoji", emojis[t]);
    const numEl = document.getElementById("simNum");
    if (numEl) { numEl.textContent = v + "%"; numEl.style.color = msgs[t].color; }
    setText("simWords", msgs[t].words);
}

function updateLivePill(online) {
    const dot  = document.querySelector(".live-dot");
    const pill = document.querySelector(".live-pill");
    if (!dot || !pill) return;
    if (online) {
        dot.style.background  = "#4ade80";
        pill.lastChild.textContent = " Sensors Live";
    } else {
        dot.style.background  = "#f87171";
        pill.lastChild.textContent = " Offline";
    }
}

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

window.initializeSoilMoisture = () => {
    fetchAllZones();
    const intv = setInterval(fetchAllZones, 30000);
    window.currentIntv = intv;
};
