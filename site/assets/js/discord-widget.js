const PROJECT_ID = "discord-bot-482803";
const API_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/server_status/latest`;

let lastDiscordWidgetData = null;
let top10DiscordSet = new Set();

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function safeUrl(url, fallback = "") {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return fallback;
}

function formatEventTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getRelativeEventTime(isoString, status) {
  const now = new Date();
  const eventTime = new Date(isoString);
  const diffMs = eventTime - now;
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (status === "active") {
    return "Live Now";
  }

  if (diffMins < 0) {
    return "Started";
  }
  if (diffMins < 60) {
    return `Starts in ${diffMins}m`;
  }
  if (diffHours < 24) {
    return `Starts in ${diffHours}h`;
  }
  return `Starts in ${diffDays}d`;
}

function updateTop10FromFields(fields) {
  const nextSet = new Set();
  if (
    fields &&
    fields.top10_discord_members &&
    fields.top10_discord_members.arrayValue &&
    fields.top10_discord_members.arrayValue.values
  ) {
    fields.top10_discord_members.arrayValue.values.forEach((v) => {
      if (v && v.stringValue) {
        nextSet.add(v.stringValue.trim().toLowerCase());
      }
    });
  }
  top10DiscordSet = nextSet;
  if (lastDiscordWidgetData) {
    renderDiscordWidget(lastDiscordWidgetData);
  }
}

function isTop10DiscordMember(member) {
  return Boolean(
    member &&
      member.username &&
      top10DiscordSet.has(member.username.trim().toLowerCase()),
  );
}

function renderDiscordWidget(data) {
  if (data.presence_count === undefined) return;

  const countEls = document.querySelectorAll(".discord-count");
  const dotEls = document.querySelectorAll(".discord-dot");
  const statusTexts = document.querySelectorAll(".discord-status-text");

  countEls.forEach((el) => (el.innerText = `${data.presence_count} Online`));
  dotEls.forEach((el) => {
    el.style.display = "block";
    el.style.backgroundColor = "#23a559";
    el.style.boxShadow = "0 0 10px #23a559";
  });
  statusTexts.forEach((el) => (el.innerText = "ONLINE"));

  const vcContainer = document.getElementById("discord-voice-channels");
  if (vcContainer && data.channels && data.channels.length > 0) {
    const membersByChannel = {};
    if (data.members) {
      data.members.forEach((m) => {
        if (m.channel_id) {
          if (!membersByChannel[m.channel_id]) {
            membersByChannel[m.channel_id] = [];
          }
          membersByChannel[m.channel_id].push(m);
        }
      });
    }

    let vcHtml = "";
    data.channels.forEach((ch) => {
      const chMembers = membersByChannel[ch.id] || [];
      if (chMembers.length > 0) {
        vcHtml += `<div style="background: rgba(0,0,0,0.3); border-radius: 8px; margin-bottom: 10px; overflow: hidden; border: 1px solid rgba(88, 101, 242, 0.2);">
                         <div style="background: rgba(88, 101, 242, 0.25); padding: 8px 15px; color: #fff; font-family: 'Oswald', sans-serif; font-size: 1.1rem; border-bottom: 1px solid rgba(88, 101, 242, 0.3); display: flex; justify-content: space-between; align-items: center;">
                             <span>🔊 ${escapeHtml(ch.name)}</span>
                             <span style="font-size: 0.85rem; color: #23a559; font-weight: bold;">${chMembers.length} active</span>
                         </div>
                         <div style="padding: 10px 15px;">
                             ${chMembers
                               .map((m) => {
                                 const isTop10 = isTop10DiscordMember(m);
                                 const avatarBorder = isTop10 ? "#facc15" : "#23a559";
                                 const top10Pill = isTop10
                                   ? `<span title="Top 10 Ranked Player" style="background: rgba(250, 204, 21, 0.16); color: #facc15; border: 1px solid rgba(250, 204, 21, 0.45); padding: 1px 6px; border-radius: 4px; font-size: 0.65rem; font-weight: 700; white-space: nowrap; letter-spacing: 0.3px;">👑 TOP 10</span>`
                                   : "";
                                 return `
                                 <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                                     <img src="${safeUrl(m.avatar_url)}" style="width: 20px; height: 20px; border-radius: 50%; border: 1px solid ${avatarBorder};" />
                                     <span style="color: #e0e0e0; font-size: 0.9rem;">${escapeHtml(m.username)}</span>
                                     ${top10Pill}
                                 </div>
                             `;
                               })
                               .join("")}
                         </div>
                     </div>`;
      }
    });
    if (vcHtml !== "") {
      vcContainer.innerHTML = `<div class="info-label" style="margin-bottom: 10px;">Active Voice Channels</div>${vcHtml}`;
    } else {
      vcContainer.innerHTML = "";
    }
  } else if (vcContainer) {
    vcContainer.innerHTML = "";
  }

  const widgetList = document.getElementById("discord-player-list");
  if (widgetList) {
    if (data.members && data.members.length > 0) {
      const l4d2Players = [];
      const top10Members = [];
      const otherGamers = [];
      const justOnline = [];
      let totalInGame = 0;

      data.members.forEach((m) => {
        // Skip members currently in voice (they already appear in the voice section above)
        if (m.channel_id) return;

        const hasGame = Boolean(m.game && m.game.name);
        const gLower = hasGame ? m.game.name.toLowerCase() : "";
        const isL4D =
          gLower.includes("left 4 dead") || gLower.includes("l4d");

        if (hasGame) totalInGame++;

        if (isL4D) {
          l4d2Players.push(m);
        } else if (isTop10DiscordMember(m)) {
          top10Members.push(m);
        } else if (hasGame) {
          otherGamers.push(m);
        } else {
          justOnline.push(m);
        }
      });

      const gamingCountEls = document.querySelectorAll(".discord-gaming-count");
      gamingCountEls.forEach((el) => (el.innerText = `${totalInGame} Playing`));

      top10Members.sort(() => Math.random() - 0.5);
      otherGamers.sort(() => Math.random() - 0.5);
      justOnline.sort(() => Math.random() - 0.5);

      l4d2Players.sort(
        (a, b) =>
          (isTop10DiscordMember(b) ? 1 : 0) -
          (isTop10DiscordMember(a) ? 1 : 0),
      );
      const activityRank = (m) => {
        if (m.game && m.game.name) return 3;
        if (m.status === "online") return 2;
        if (m.status === "idle") return 1;
        return 0;
      };
      top10Members.sort((a, b) => activityRank(b) - activityRank(a));

      const displayMembers = [
        ...l4d2Players,
        ...top10Members,
        ...otherGamers,
        ...justOnline,
      ];

      const scrollHint = document.getElementById("discord-scroll-hint");
      if (scrollHint) {
        scrollHint.innerText =
          displayMembers.length > 0
            ? `${displayMembers.length} online • Scroll to browse`
            : "Live Gaming & Online";
      }

      widgetList.innerHTML = displayMembers
        .map((m) => {
          let statusColor = "#10b981";
          if (m.status === "idle") statusColor = "#f59e0b";
          if (m.status === "dnd") statusColor = "#ef4444";

          const isTop10 = isTop10DiscordMember(m);
          const avatarBorderStyle = isTop10
            ? "border: 1.5px solid #facc15; box-sizing: border-box;"
            : "";
          const top10BadgeHtml = isTop10
            ? `<span title="Top 10 Ranked Player" style="background: rgba(250, 204, 21, 0.16); color: #facc15; border: 1px solid rgba(250, 204, 21, 0.45); padding: 2px 6px; border-radius: 4px; font-size: 0.65rem; font-weight: 700; white-space: nowrap; letter-spacing: 0.3px;">👑 TOP 10</span>`
            : "";

          let gameHtml = "";
          let badgeHtml = "";

          if (m.game && m.game.name) {
            const isL4D =
              m.game.name.toLowerCase().includes("left 4 dead") ||
              m.game.name.toLowerCase().includes("l4d");
            if (isL4D) {
              gameHtml = `<div style="color: #ef4444; font-size: 0.75rem; font-weight: bold; display: flex; align-items: center; gap: 4px;">🧟 Playing L4D2</div>`;
              badgeHtml = `<span style="background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.4); padding: 2px 7px; border-radius: 4px; font-size: 0.68rem; font-weight: bold; white-space: nowrap;">IN L4D2</span>`;
            } else {
              const safeGameName = escapeHtml(m.game.name);
              gameHtml = `<div style="color: #c084fc; font-size: 0.75rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 140px; display: flex; align-items: center; gap: 4px;" title="${safeGameName}">🎮 ${safeGameName}</div>`;
              badgeHtml = `<span style="background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); padding: 2px 7px; border-radius: 4px; font-size: 0.68rem; font-weight: 500; white-space: nowrap;">IN-GAME</span>`;
            }
          } else {
            gameHtml = `<div style="color: #71717a; font-size: 0.75rem;">Online on Discord</div>`;
            badgeHtml = `<span style="color: ${statusColor}; font-size: 0.7rem; font-weight: 600; text-transform: uppercase;">${escapeHtml(m.status || "online")}</span>`;
          }

          return `
            <div class="player-item" style="display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; gap: 10px;">
              <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                <div style="position: relative; flex-shrink: 0;">
                  <img src="${safeUrl(m.avatar_url)}" style="width: 26px; height: 26px; border-radius: 50%; display: block; ${avatarBorderStyle}" />
                  <span style="position: absolute; bottom: -1px; right: -1px; width: 8px; height: 8px; border-radius: 50%; background: ${statusColor}; border: 1.5px solid #141414;"></span>
                </div>
                <div style="min-width: 0;">
                  <div style="color: #f4f4f5; font-size: 0.88rem; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 150px;">${escapeHtml(m.username)}</div>
                  ${gameHtml}
                </div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
                ${top10BadgeHtml}${badgeHtml}
              </div>
            </div>
          `;
        })
        .join("");
    } else {
      widgetList.innerHTML =
        '<div style="padding:15px; text-align:center; color:#888;">No members currently online.</div>';
    }
  }
}

async function fetchDiscordData() {
  const btn = document.querySelector("#discord-widget .refresh-btn");
  if (btn) btn.innerText = "REFRESHING...";

  try {
    const response = await fetch(
      "https://discord.com/api/guilds/1260090854840733696/widget.json",
    );
    if (!response.ok) throw new Error("Discord API Error");
    const data = await response.json();
    if (data.presence_count !== undefined) {
      lastDiscordWidgetData = data;
      renderDiscordWidget(data);
    }
  } catch (e) {
    console.error("Discord Widget Error:", e);
    const statusTexts = document.querySelectorAll(".discord-status-text");
    statusTexts.forEach((el) => (el.innerText = "OFFLINE"));
    const dotEls = document.querySelectorAll(".discord-dot");
    dotEls.forEach((el) => {
      el.style.backgroundColor = "#dc2626";
      el.style.boxShadow = "0 0 10px #dc2626";
      el.style.display = "block";
    });
    const widgetList = document.getElementById("discord-player-list");
    if (widgetList) {
      widgetList.innerHTML =
        '<div class="offline-msg">Widget API unavailable.</div>';
    }
  } finally {
    if (btn) btn.innerText = "Refresh";
  }
}
