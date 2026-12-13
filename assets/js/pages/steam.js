async function fetchSteamData() {
  const btn = document.getElementById("steam-refresh-btn");
  if (btn) btn.innerText = "Refreshing...";

  try {
    const API_URL =
      "https://firestore.googleapis.com/v1/projects/discord-bot-482803/databases/(default)/documents/server_status/latest";
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Firestore API Error");

    const data = await response.json();
    const fields = data.fields;

    if (fields) {
      if (fields.steam_members && fields.steam_members.stringValue) {
        document.getElementById("steam-members").innerText =
          fields.steam_members.stringValue;
      }
      if (fields.steam_in_game && fields.steam_in_game.stringValue) {
        document.getElementById("steam-ingame").innerText =
          fields.steam_in_game.stringValue;
      }
      if (fields.steam_online && fields.steam_online.stringValue) {
        document.getElementById("steam-online").innerText =
          fields.steam_online.stringValue;
      }
      if (fields.steam_avatar && fields.steam_avatar.stringValue) {
        document.getElementById("steam-avatar").src =
          fields.steam_avatar.stringValue;
      }
    }
  } catch (e) {
    console.error("Steam Widget Error:", e);
  } finally {
    if (btn) btn.innerText = "Refresh";
  }
}

fetchSteamData();
setInterval(fetchSteamData, 60000);
