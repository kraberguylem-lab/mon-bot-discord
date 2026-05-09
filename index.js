require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");

console.log("🔄 Bot en cours de démarrage...");

// 🧠 TIMER START (ajout pour mesurer lenteur login)
const start = Date.now();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// =========================
// 📊 STATUS DISCORD / BOT
// =========================

// ⚠️ si login trop long → Discord lent ou down
setTimeout(() => {
    if (!client.isReady()) {
        console.log("⏳ Discord lent ou bot toujours pas connecté...");
    }
}, 15000);

// 💓 debug websocket (si connexion OK / instable)
client.on("debug", (info) => {
    if (info.includes("Heartbeat")) {
        console.log("💓 Heartbeat Discord OK");
    }
});

client.on("warn", (info) => {
    console.log("⚠️ WARN:", info);
});

client.on("error", (err) => {
    console.log("❌ ERROR CLIENT:", err);
});

// =========================
// EVENTS
// =========================

require("./events/ready")(client);
require("./events/interactionCreate")(client);
require("./events/guildMemberAdd")(client);
require("./events/messageCreate")(client);

// =========================
// LOGIN + STATUS
// =========================

client.login(process.env.TOKEN)
    .then(() => {
        console.log("🔐 Login envoyé à Discord...");
    })
    .catch((err) => {
        console.log("❌ ERREUR LOGIN:", err);
    });

// 🟢 BOT READY (affichage temps démarrage)
client.once("ready", () => {
    const time = Date.now() - start;

    console.log("━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ BOT CONNECTÉ");
    console.log(`⚡ Temps de démarrage: ${time}ms`);
    console.log("━━━━━━━━━━━━━━━━━━━━");
});