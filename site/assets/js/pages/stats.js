const LEADERBOARD_API =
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

async function fetchLeaderboardData() {
  const weeklyEl = document.getElementById("weekly-leaderboard");
  const monthlyEl = document.getElementById("monthly-leaderboard");

  try {
    const response = await fetch(LEADERBOARD_API);
    if (!response.ok) throw new Error("API Network Error");
    const json = await response.json();
    const fields = json.fields;

    const renderList = (arrayValue) => {
      if (
        !arrayValue ||
        !arrayValue.values ||
        arrayValue.values.length === 0
      ) {
        return '<div style="padding:15px; text-align:center; color:#888;">No scores recorded yet.</div>';
      }
      return arrayValue.values
        .map((item, index) => {
          const name = item.mapValue?.fields?.name?.stringValue || "Unknown Player";
          const points =
            item.mapValue?.fields?.points?.integerValue ||
            item.mapValue?.fields?.points?.doubleValue ||
            0;
          let parsedPoints = parseInt(points);
          if (isNaN(parsedPoints)) parsedPoints = 0;

          let rankStyle = "color: #bbb;";
          if (index === 0)
            rankStyle =
              "color: #FFD700; font-weight: bold; text-shadow: 0 0 5px rgba(255, 215, 0, 0.5);";
          if (index === 1) rankStyle = "color: #C0C0C0; font-weight: bold;";
          if (index === 2) rankStyle = "color: #CD7F32; font-weight: bold;";

          return `
            <div class="player-item" style="display: flex; justify-content: space-between; padding: 12px 15px; border-bottom: 1px solid rgba(255,255,255,0.05);">
              <div style="display: flex; gap: 15px; align-items: center;">
                <span style="font-family: 'Oswald', sans-serif; font-size: 1.2rem; width: 25px; text-align: center; ${rankStyle}">#${index + 1}</span>
                <span style="font-weight: 500; font-size: 1.05rem;">${escapeHtml(name)}</span>
              </div>
              <span style="color: var(--accent-color); font-family: 'Oswald', sans-serif; font-size: 1.1rem;">${parsedPoints.toLocaleString()} PTS</span>
            </div>
          `;
        })
        .join("");
    };

    if (fields.weekly_leaderboard && fields.weekly_leaderboard.arrayValue) {
      weeklyEl.innerHTML = renderList(fields.weekly_leaderboard.arrayValue);
    } else {
      weeklyEl.innerHTML =
        '<div style="padding:15px; text-align:center; color:#888;">No scores recorded yet.</div>';
    }

    if (fields.monthly_leaderboard && fields.monthly_leaderboard.arrayValue) {
      monthlyEl.innerHTML = renderList(fields.monthly_leaderboard.arrayValue);
    } else {
      monthlyEl.innerHTML =
        '<div style="padding:15px; text-align:center; color:#888;">No scores recorded yet.</div>';
    }
  } catch (e) {
    console.error("Leaderboard Error:", e);
    weeklyEl.innerHTML =
      '<div class="offline-msg">Unable to load leaderboards.</div>';
    monthlyEl.innerHTML =
      '<div class="offline-msg">Unable to load leaderboards.</div>';
  }
}

fetchLeaderboardData();
setInterval(fetchLeaderboardData, 60000);
