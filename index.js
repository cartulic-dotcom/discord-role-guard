// index.js
const { Client, GatewayIntentBits, AuditLogEvent } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const GUILD_ID = process.env.GUILD_ID; // your server ID
const ROLE_ID = process.env.ROLE_ID;   // the protected role ID

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("guildUpdate", async (oldGuild, newGuild) => {
  if (newGuild.id !== GUILD_ID) return;

  try {
    const logs = await newGuild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.RoleUpdate });
    const log = logs.entries.first();
    if (!log) return;

    const role = await newGuild.roles.fetch(ROLE_ID);
    if (!role) return;

    // If mentionable was changed and it’s OFF → turn it back ON
    if (role.mentionable === false) {
      await role.setMentionable(true, "Auto-reverting mentionable off change.");
      console.log("🔄 Reverted role mentionable setting back to ON");
    }
  } catch (err) {
    console.error("Error checking logs:", err);
  }
});

client.login(process.env.DISCORD_TOKEN);
