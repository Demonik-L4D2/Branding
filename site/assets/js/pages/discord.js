async function fetchServerEvents() {
  const btn = document.querySelector("#events-widget .refresh-btn");
  if (btn) btn.innerText = "REFRESHING...";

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
          description: m.description ? m.description.stringValue : "",
          start_time: m.start_time ? m.start_time.stringValue : "",
          end_time:
            m.end_time && m.end_time.stringValue
              ? m.end_time.stringValue
              : null,
          status: m.status ? m.status.stringValue : "",
          location: m.location ? m.location.stringValue : "",
          url: m.url ? m.url.stringValue : "",
          cover_url:
            m.cover_url && m.cover_url.stringValue
              ? m.cover_url.stringValue
              : null,
          user_count: m.user_count?.integerValue
            ? parseInt(m.user_count.integerValue)
            : m.user_count?.stringValue
              ? parseInt(m.user_count.stringValue)
              : 0,
        };
      });
    }
    renderDiscordEvents(discordEvents);
  } catch (e) {
    console.error("Events Widget Error:", e);
    const eventsListEl = document.getElementById("events-list");
    if (eventsListEl) {
      eventsListEl.innerHTML = `
        <div style="padding: 25px; text-align: center; color: #888; background: rgba(0, 0, 0, 0.2); border-radius: 6px; border: 1px dashed rgba(255, 255, 255, 0.1);">
          <div style="font-weight: bold; color: #dc2626; margin-bottom: 4px;">Events Unavailable</div>
          <div style="font-size: 0.85rem; color: #666;">Could not sync events from the Discord bot.</div>
        </div>
      `;
    }
  } finally {
    if (btn) btn.innerText = "Refresh";
  }
}

function parseDiscordMarkdown(text) {
  if (!text) return "";

  const emojiMap = {
    ":one:": "1️⃣",
    ":two:": "2️⃣",
    ":three:": "3️⃣",
    ":four:": "4️⃣",
    ":five:": "5️⃣",
    ":six:": "6️⃣",
    ":seven:": "7️⃣",
    ":eight:": "8️⃣",
    ":nine:": "9️⃣",
    ":zero:": "0️⃣",
    ":test_tube:": "🧪",
    ":video_game:": "🎮",
    ":loudspeaker:": "📢",
    ":calendar:": "📅",
    ":trophy:": "🏆",
    ":crown:": "👑",
    ":fire:": "🔥",
    ":warning:": "⚠️",
    ":alarm_clock:": "⏰",
    ":party:": "🎉",
    ":martial_arts_uniform:": "🥋",
  };

  let parsed = text;
  Object.keys(emojiMap).forEach((key) => {
    parsed = parsed.replaceAll(key, emojiMap[key]);
  });

  parsed = parsed.replace(/<a?:[a-zA-Z0-9_-]+:\d+>/g, "");
  parsed = parsed.replace(/:[a-zA-Z0-9_-]+:/g, "");

  let html = parsed
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

  html = html.replace(/\*\*\*(.*?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.*?)\*/g, "<em>$1</em>");
  html = html.replace(/_(.*?)_/g, "<em>$1</em>");
  html = html.replace(/__(.*?)__/g, "<u>$1</u>");
  html = html.replace(/~~(.*?)~~/g, "<s>$1</s>");
  html = html.replace(/`(.*?)`/g, "<code>$1</code>");
  html = html.replace(/\[(.*?)\]\((.*?)\)/g, (_, label, url) => {
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      return `<a href="${trimmed}" target="_blank" rel="noopener noreferrer" style="color: #5865F2; text-decoration: underline;">${label}</a>`;
    }
    return label;
  });

  return html;
}

function renderDiscordEvents(discordEvents) {
  const eventsListEl = document.getElementById("events-list");
  const eventsScrollBar = document.getElementById("events-scroll-bar");
  const eventsScrollHint = document.getElementById("events-scroll-hint");
  if (!eventsListEl) return;

  if (eventsScrollBar) {
    if (discordEvents.length > 1) {
      eventsScrollBar.style.display = "flex";
      if (eventsScrollHint) {
        eventsScrollHint.innerText = `${discordEvents.length} events • Scroll to browse`;
      }
    } else {
      eventsScrollBar.style.display = "none";
    }
  }

  if (discordEvents.length > 0) {
    eventsListEl.innerHTML = discordEvents
      .map((event) => {
        const badgeClass = event.status === "active" ? "active" : "scheduled";
        const badgeText = event.status === "active" ? "Live Now" : "Upcoming";
        const relativeTime = getRelativeEventTime(
          event.start_time,
          event.status,
        );
        const formattedTime = formatEventTime(event.start_time);

        const safeCoverUrl = safeUrl(event.cover_url);
        const safeEventName = escapeHtml(event.name);
        const safeEventUrl = safeUrl(
          event.url,
          "https://discord.gg/wGU8ndUCh7",
        );

        const coverHtml = safeCoverUrl
          ? `<img src="${safeCoverUrl}" class="event-cover" alt="${safeEventName}" />`
          : `<div class="event-cover-placeholder"></div>`;

        const descHtml = event.description
          ? `<div class="event-desc">${parseDiscordMarkdown(event.description)}</div>`
          : "";

        const locHtml = event.location
          ? `<div class="event-location">
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C10.3 20 2 12.3 2 10a10 10 0 0 1 20 0c0 2.3-8.3 10-10 11.7z"/></svg>
               <span>${escapeHtml(event.location)}</span>
             </div>`
          : "";

        const interestedHtml =
          event.user_count > 0
            ? `<span class="event-interested" title="${event.user_count} People Interested">
                 <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                 ${event.user_count} Interested
               </span>`
            : "";

        return `
          <div class="event-card">
            ${coverHtml}
            <div class="event-details">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="event-badge ${badgeClass}">${badgeText}</span>
                  ${interestedHtml}
                </div>
                <span class="event-time" style="font-weight: bold; color: #5865f2;">${relativeTime}</span>
              </div>
              <h4 class="event-title">${safeEventName}</h4>
              <div class="event-time">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span>${formattedTime}</span>
              </div>
              ${descHtml}
              ${locHtml}
              <a href="${safeEventUrl}" target="_blank" rel="noopener noreferrer" class="event-btn">Join Event</a>
            </div>
          </div>
        `;
      })
      .join("");
  } else {
    eventsListEl.innerHTML = `
      <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; min-height: 220px; padding: 25px; text-align: center; color: #888; background: rgba(0, 0, 0, 0.2); border-radius: 6px; border: 1px dashed rgba(255, 255, 255, 0.1);">
        <div style="font-size: 1.5rem; margin-bottom: 8px;">📅</div>
        <div style="font-weight: bold; color: #eee; margin-bottom: 4px;">No Events Scheduled</div>
        <div style="font-size: 0.85rem; color: #666;">Check back later or join Discord to suggest an event!</div>
      </div>
    `;
  }
}

fetchDiscordData();
fetchServerEvents();
setInterval(fetchDiscordData, 60000);
setInterval(fetchServerEvents, 60000);
