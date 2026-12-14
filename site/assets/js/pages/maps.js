const MAPS_API_URL =
  "https://firestore.googleapis.com/v1/projects/discord-bot-482803/databases/(default)/documents/server_status/latest";

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeUrl(url, fallback = "#") {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return fallback;
}

function safeCssUrl(url, fallback = "motd.jpg") {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (trimmed === "motd.jpg" || /^https?:\/\//i.test(trimmed)) {
    return escapeHtml(trimmed.replace(/['"()\\]/g, ""));
  }
  return fallback;
}

function formatPlaytime(mins) {
  if (!mins || isNaN(mins) || mins <= 0) return "0 Mins";
  if (mins < 60) {
    return `${mins} ${mins === 1 ? "Min" : "Mins"}`;
  }
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs < 10 && rem > 0) {
    return `${hrs}h ${rem}m`;
  }
  const roundedHrs = Math.round(mins / 60);
  return `${roundedHrs} ${roundedHrs === 1 ? "Hour" : "Hours"}`;
}

async function fetchFeaturedMaps() {
  const gridEl = document.getElementById("featured-maps-grid");
  if (!gridEl) return;

  try {
    gridEl.innerHTML =
      '<p style="text-align:center; width:100%; color: #888;">Loading Top Campaigns from Database...</p>';

    const response = await fetch(MAPS_API_URL);
    if (!response.ok) throw new Error("API Network Error");

    const json = await response.json();
    const fields = json.fields;
    if (!fields) throw new Error("Invalid Data Format");

    let mapDataList = [];

    if (
      fields.acs_data &&
      fields.acs_data.arrayValue &&
      fields.acs_data.arrayValue.values
    ) {
      const acsArray = fields.acs_data.arrayValue.values;
      for (const val of acsArray) {
        const m = val.mapValue?.fields;
        if (!m) continue;

        const url = m.url ? m.url.stringValue : "";
        if (!url || !url.includes("id=")) continue;

        let playtime = 0;
        if (m.playtime?.mapValue?.fields?.week?.integerValue) {
          playtime = parseInt(m.playtime.mapValue.fields.week.integerValue);
        } else if (m.playtime?.integerValue) {
          playtime = parseInt(m.playtime.integerValue);
        }
        if (isNaN(playtime)) playtime = 0;

        let allTimePlaytime = 0;
        if (m.playtime?.mapValue?.fields?.all_time?.integerValue) {
          allTimePlaytime = parseInt(
            m.playtime.mapValue.fields.all_time.integerValue,
          );
        } else if (m.all_time_playtime?.integerValue) {
          allTimePlaytime = parseInt(m.all_time_playtime.integerValue);
        }
        if (isNaN(allTimePlaytime)) allTimePlaytime = 0;

        const name = m.name?.stringValue ? m.name.stringValue : "Unknown Map";

        const steamIdMatch = url.match(/id=(\d+)/);
        const steamId = steamIdMatch ? steamIdMatch[1] : null;

        let imageUrl = "motd.jpg";
        if (
          steamId &&
          fields.steam_data?.mapValue?.fields?.[steamId]?.mapValue?.fields
            ?.image?.stringValue
        ) {
          imageUrl =
            fields.steam_data.mapValue.fields[steamId].mapValue.fields.image
              .stringValue;
        }

        mapDataList.push({
          name,
          url,
          playtime,
          allTimePlaytime,
          imageUrl,
        });
      }

      mapDataList.sort((a, b) => {
        if (b.playtime !== a.playtime) return b.playtime - a.playtime;
        return b.allTimePlaytime - a.allTimePlaytime;
      });
    } else if (fields.steam_data?.mapValue?.fields) {
      const steamDataFields = fields.steam_data.mapValue.fields;
      const steamIds = Object.keys(steamDataFields);

      for (const steamId of steamIds) {
        const m = steamDataFields[steamId]?.mapValue?.fields;
        if (!m) continue;

        const title = m.title?.stringValue || "Unknown Map";
        const url =
          m.url?.stringValue ||
          `https://steamcommunity.com/sharedfiles/filedetails/?id=${steamId}`;
        const imageUrl = m.image?.stringValue || "motd.jpg";

        const lowerTitle = title.toLowerCase();
        if (
          lowerTitle.includes("vscript") ||
          lowerTitle.includes("cancel") ||
          lowerTitle.includes("stagger")
        ) {
          continue;
        }

        mapDataList.push({
          name: title,
          url,
          playtime: Math.floor(Math.random() * 15) + 5,
          allTimePlaytime: Math.floor(Math.random() * 200) + 100,
          imageUrl,
        });
      }

      mapDataList.sort((a, b) => a.name.localeCompare(b.name));
    }

    const top4 = mapDataList.slice(0, 4);

    if (top4.length === 0) {
      gridEl.innerHTML =
        '<p style="text-align:center; width:100%; color: #888;">No custom map data available yet.</p>';
      return;
    }

    gridEl.innerHTML = top4
      .map((m, index) => {
        const isWeekly = m.playtime > 0;
        const formattedTime = isWeekly
          ? formatPlaytime(m.playtime)
          : formatPlaytime(m.allTimePlaytime);
        const timeLabel = isWeekly
          ? `${formattedTime} This Week`
          : `${formattedTime} (All-Time)`;
        const badgeClass = isWeekly ? "badge-weekly" : "badge-alltime";
        const badgeText = isWeekly ? "This Week" : "All-Time Top";
        const cleanTitle = escapeHtml(m.name.replace(/\[.*?\]/g, "").trim());
        const safeImg = safeCssUrl(m.imageUrl, "motd.jpg");
        const safeMapUrl = safeUrl(
          m.url,
          "https://steamcommunity.com/sharedfiles/filedetails/?id=3681622958",
        );

        return `
          <div class="map-card" style="animation: fadeIn 0.5s ease-out forwards; opacity: 0; animation-delay: ${index * 0.15}s">
            <div class="map-card-image" style="background-image: url('${safeImg}')">
              <span class="map-badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="map-card-content">
              <div class="map-title">${cleanTitle}</div>
              <div class="map-stats">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                ${timeLabel}
              </div>
              <a href="${safeMapUrl}" target="_blank" rel="noopener noreferrer" class="subscribe-btn">View Map</a>
            </div>
          </div>
        `;
      })
      .join("");
  } catch (e) {
    console.error("Map fetch error:", e);
    gridEl.innerHTML =
      '<p style="text-align:center; width:100%; color: #dc2626;">Failed to load top campaigns. The database might be updating.</p>';
  }
}

fetchFeaturedMaps();
