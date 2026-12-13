const VANILLA_MAPS = {
  // Dead Center
  c1m1_hotel: "Dead Center: The Hotel",
  c1m2_streets: "Dead Center: Streets",
  c1m3_mall: "Dead Center: Mall",
  c1m4_atrium: "Dead Center: Atrium",
  // Dark Carnival
  c2m1_highway: "Dark Carnival: Highway",
  c2m2_fairgrounds: "Dark Carnival: Fairgrounds",
  c2m3_coaster: "Dark Carnival: Coaster",
  c2m4_barns: "Dark Carnival: Barns",
  c2m5_concert: "Dark Carnival: Concert",
  // Swamp Fever
  c3m1_plankcountry: "Swamp Fever: Plank Country",
  c3m2_swamp: "Swamp Fever: Swamp",
  c3m3_shantytown: "Swamp Fever: Shanty Town",
  c3m4_plantation: "Swamp Fever: Plantation",
  // Hard Rain
  c4m1_milltown_a: "Hard Rain: Milltown",
  c4m2_sugarmill_a: "Hard Rain: Sugar Mill",
  c4m3_sugarmill_b: "Hard Rain: Mill Escape",
  c4m4_milltown_b: "Hard Rain: Return to Town",
  c4m5_milltown_escape: "Hard Rain: Escape",
  // The Parish
  c5m1_waterfront: "The Parish: Waterfront",
  c5m2_park: "The Parish: Park",
  c5m3_cemetery: "The Parish: Cemetery",
  c5m4_quarter: "The Parish: Quarter",
  c5m5_bridge: "The Parish: Bridge",
  // The Passing
  c6m1_riverbank: "The Passing: Riverbank",
  c6m2_bedlam: "The Passing: Underground",
  c6m3_port: "The Passing: Port",
  // The Sacrifice
  c7m1_docks: "The Sacrifice: Docks",
  c7m2_barge: "The Sacrifice: Barge",
  c7m3_port: "The Sacrifice: Port",
  // No Mercy
  c8m1_apartment: "No Mercy: Apartments",
  c8m2_subway: "No Mercy: Subway",
  c8m3_sewers: "No Mercy: Sewers",
  c8m4_interior: "No Mercy: Hospital",
  c8m5_rooftop: "No Mercy: Rooftop",
  // Crash Course
  c9m1_alleys: "Crash Course: The Alleys",
  c9m2_lots: "Crash Course: The Truck Depot",
  // Death Toll
  c10m1_caves: "Death Toll: The Turnpike",
  c10m2_drainage: "Death Toll: The Drains",
  c10m3_ranchhouse: "Death Toll: The Church",
  c10m4_mainstreet: "Death Toll: The Town",
  c10m5_houseboat: "Death Toll: Boathouse",
  // Dead Air
  c11m1_greenhouse: "Dead Air: Greenhouse",
  c11m2_offices: "Dead Air: Crane",
  c11m3_garage: "Dead Air: Garage",
  c11m4_terminal: "Dead Air: Terminal",
  c11m5_runway: "Dead Air: Runway",
  // Blood Harvest
  c12m1_hilltop: "Blood Harvest: The Woods",
  c12m2_traintunnel: "Blood Harvest: The Tunnel",
  c12m3_bridge: "Blood Harvest: The Bridge",
  c12m4_barn: "Blood Harvest: The Train Station",
  c12m5_cornfield: "Blood Harvest: Farmhouse",
  // Cold Stream
  c13m1_alpinecreek: "Cold Stream: Alpine Creek",
  c13m2_southpinestream: "Cold Stream: South Pine Stream",
  c13m3_memorialbridge: "Cold Stream: Memorial Bridge",
  c13m4_cutthroatcreek: "Cold Stream: Cutthroat Creek",
  // The Last Stand
  c14m1_junkyard: "The Last Stand: The Junkyard",
  c14m2_lighthouse: "The Last Stand: The Lighthouse",
};

async function fetchServerData() {
  const mapEl = document.getElementById("map-name");
  const countEl = document.getElementById("player-count");
  const listEl = document.getElementById("player-list");
  const dotEl = document.getElementById("status-dot");
  const btn = document.querySelector("#server-widget .refresh-btn");

  if (btn) btn.innerText = "REFRESHING...";
  dotEl.style.backgroundColor = "#eab308";
  dotEl.style.boxShadow = "none";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("API Network Error");

    const json = await response.json();
    const fields = json.fields;

    if (!fields) throw new Error("Invalid Data Format");
    updateTop10FromFields(fields);

    let discordEvents = [];
    if (
      fields.discord_events &&
      fields.discord_events.arrayValue &&
      fields.discord_events.arrayValue.values
    ) {
      discordEvents = fields.discord_events.arrayValue.values.map((val) => {
        const m = val.mapValue ? val.mapValue.fields : {};
        return {
          id: m.id ? m.id.stringValue : "",
          name: m.name ? m.name.stringValue : "",
          start_time: m.start_time ? m.start_time.stringValue : "",
          status: m.status ? m.status.stringValue : "",
          user_count: m.user_count?.integerValue
            ? parseInt(m.user_count.integerValue)
            : m.user_count?.stringValue
              ? parseInt(m.user_count.stringValue)
              : 0,
        };
      });
    }
    renderEventBanner(discordEvents);

    const isOnline = fields.online ? fields.online.booleanValue : false;

    if (!isOnline) throw new Error("Server Reported Offline");

    let friendlyMap = fields.friendly_map ? fields.friendly_map.stringValue : "";

    if (!friendlyMap) {
      const rawMap = fields.name ? fields.name.stringValue : "Unknown";
      const mapCode = fields.map ? fields.map.stringValue : "";
      friendlyMap = VANILLA_MAPS[mapCode.toLowerCase()];

      if (!friendlyMap) {
        if (rawMap && rawMap !== "Unknown") {
          const parts = rawMap.split("|");

          if (parts.length > 1) {
            let mapPart = parts[parts.length - 1].trim();
            if (mapPart === "") {
              friendlyMap = mapCode || "Idle";
            } else {
              const chapterMatch = mapPart.match(/\[(\d+)(?:-\d+)?\]/);
              let cleanName = mapPart.replace(/\[.*?\]/, "").trim();

              friendlyMap = cleanName;
              if (chapterMatch) {
                friendlyMap += ` Chapter ${chapterMatch[1]}`;
              }
            }
          } else {
            friendlyMap = mapCode || "Idle";
          }
        } else {
          friendlyMap = mapCode ? mapCode : "Scanning...";
        }
      }
    }

    const mapUrl = fields.map_url ? fields.map_url.stringValue : null;
    if (mapUrl) {
      const linkIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-left: 6px; vertical-align: baseline; opacity: 0.8;"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;

      mapEl.innerHTML = `<a href="${mapUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-color); text-decoration: none; border-bottom: 1px solid var(--accent-color); padding-bottom: 2px; transition: all 0.3s ease; pointer-events: auto; display: inline-flex; align-items: center; text-shadow: 0 0 10px rgba(229, 9, 20, 0.3);">${friendlyMap}${linkIcon}</a>`;

      const mapLink = mapEl.querySelector("a");
      if (mapLink) {
        mapLink.addEventListener("mouseover", () => {
          mapLink.style.color = "#fff";
          mapLink.style.borderColor = "#fff";
          mapLink.style.textShadow = "0 0 10px rgba(255, 255, 255, 0.5)";
        });
        mapLink.addEventListener("mouseout", () => {
          mapLink.style.color = "var(--accent-color)";
          mapLink.style.borderColor = "var(--accent-color)";
          mapLink.style.textShadow = "0 0 10px rgba(229, 9, 20, 0.3)";
        });
      }
    } else {
      mapEl.innerText = friendlyMap;
    }

    let count = fields.players?.integerValue ? parseInt(fields.players.integerValue) : 0;
    if (isNaN(count)) count = 0;

    let max = fields.max_players?.integerValue ? parseInt(fields.max_players.integerValue) : 20;
    if (isNaN(max)) max = 20;

    let players = [];
    if (
      fields.player_list &&
      fields.player_list.arrayValue &&
      fields.player_list.arrayValue.values
    ) {
      players = fields.player_list.arrayValue.values.map((v) => v.stringValue);
    }

    countEl.innerText = `${count}/${max}`;

    const serverScrollBar = document.getElementById("server-scroll-bar");
    const serverScrollHint = document.getElementById("server-scroll-hint");

    if (players.length > 0) {
      if (serverScrollBar) serverScrollBar.style.display = "flex";
      if (serverScrollHint) {
        serverScrollHint.innerText =
          players.length > 5
            ? `${players.length} in-game • Scroll to browse`
            : "In-Game Now";
      }
      listEl.innerHTML = players
        .map(
          (p) => `
              <div class="player-item">
                <span style="max-width: 70%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${p}</span>
                <span style="color:#16a34a; font-size:0.7rem; font-weight:bold; align-self:center;">ONLINE</span>
              </div>
            `,
        )
        .join("");
    } else {
      if (serverScrollBar) serverScrollBar.style.display = "none";
      listEl.innerHTML =
        '<div style="padding:15px; text-align:center; color:#888;">The server is currently empty.</div>';
    }

    const graphContainer = document.getElementById("graph-container");
    const graphImg = document.getElementById("activity-graph");
    if (fields.chart_url && fields.chart_url.stringValue) {
      const cacheBuster = `?t=${new Date().getTime()}`;
      graphImg.src = fields.chart_url.stringValue + cacheBuster;
      graphContainer.style.display = "block";
    } else {
      if (graphContainer) graphContainer.style.display = "none";
    }

    dotEl.style.backgroundColor = "#16a34a";
    dotEl.style.boxShadow = "0 0 10px #16a34a";
  } catch (e) {
    console.error("Widget Error:", e);
    mapEl.innerText = "OFFLINE";
    countEl.innerText = "0/20";
    dotEl.style.backgroundColor = "#dc2626";
    dotEl.style.boxShadow = "0 0 10px #dc2626";
    const offlineScrollBar = document.getElementById("server-scroll-bar");
    if (offlineScrollBar) offlineScrollBar.style.display = "none";
    listEl.innerHTML = `
            <div class="offline-msg">
              Server may be offline, start the Discord Bot to sync status.
            </div>
          `;
  } finally {
    if (btn) btn.innerText = "REFRESH";
  }
}

function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderEventBanner(discordEvents) {
  const bannerEl = document.getElementById("home-event-banner");
  if (!bannerEl) return;

  if (!discordEvents || discordEvents.length === 0) {
    bannerEl.style.display = "none";
    bannerEl.innerHTML = "";
    return;
  }

  const sorted = [...discordEvents].sort((a, b) => {
    if (a.status === "active" && b.status !== "active") return -1;
    if (b.status === "active" && a.status !== "active") return 1;
    return new Date(a.start_time) - new Date(b.start_time);
  });

  const ev = sorted[0];
  const isActive = ev.status === "active";
  const badgeClass = isActive ? "active" : "scheduled";
  const badgeText = isActive ? "Live Now" : "Upcoming Event";
  const accentBorder = isActive ? "#23a559" : "#5865f2";
  const formattedTime = formatEventTime(ev.start_time);
  const relativeTime = getRelativeEventTime(ev.start_time, ev.status);
  const extraCount =
    sorted.length > 1
      ? `<span style="color: #9ca3af; font-size: 0.78rem;">&nbsp;(+${sorted.length - 1} more)</span>`
      : "";

  bannerEl.innerHTML = `
    <a
      href="discord.html#events-widget"
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding: 10px 14px;
        background: rgba(88, 101, 242, 0.14);
        border: 1px solid rgba(88, 101, 242, 0.4);
        border-left: 3px solid ${accentBorder};
        border-radius: 8px;
        text-decoration: none;
        transition: background 0.2s ease, border-color 0.2s ease;
      "
      onmouseover="this.style.background='rgba(88, 101, 242, 0.22)'; this.style.borderColor='rgba(88, 101, 242, 0.7)';"
      onmouseout="this.style.background='rgba(88, 101, 242, 0.14)'; this.style.borderColor='rgba(88, 101, 242, 0.4)';"
    >
      <div style="display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; flex-wrap: wrap;">
        <span class="event-badge ${badgeClass}">${badgeText}</span>
        <div style="min-width: 0;">
          <div style="color: #fff; font-size: 0.9rem; font-weight: 600; line-height: 1.25;">
            ${escapeHtml(ev.name)}${extraCount}
          </div>
          <div style="color: #a5b4fc; font-size: 0.78rem; margin-top: 2px;">
            📅 ${formattedTime} • ${relativeTime}
          </div>
        </div>
      </div>
      <span style="color: #818cf8; font-size: 0.8rem; font-weight: 700; white-space: nowrap;">
        Details →
      </span>
    </a>
  `;
  bannerEl.style.display = "block";
}

// Initial Load
fetchServerData();
fetchDiscordData();

// Auto-refresh every 60s
setInterval(() => {
  fetchServerData();
  fetchDiscordData();
}, 60000);
