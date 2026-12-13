async function fetchDiscordData() {
  try {
    const response = await fetch(
      "https://discord.com/api/guilds/1260090854840733696/widget.json",
    );
    if (!response.ok) throw new Error("Discord API Error");
    const data = await response.json();
    if (data.presence_count !== undefined) {
      const countEls = document.querySelectorAll(".discord-count");
      const dotEls = document.querySelectorAll(".discord-dot");

      countEls.forEach((el) => (el.innerText = `${data.presence_count} Online`));
      dotEls.forEach((el) => (el.style.display = "block"));
    }
  } catch (e) {
    console.error("Discord Widget Error:", e);
  }
}

fetchDiscordData();
setInterval(fetchDiscordData, 60000);
