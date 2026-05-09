const discordTranscripts = require("discord-html-transcripts");
const config = require("../config");

module.exports = (client) => {

client.on("messageCreate", async (m) => {

    try {

        if (m.author.bot) return;
        if (m.content !== "!close") return;
        if (!m.channel.name.startsWith("ticket-")) return;

        await m.reply("🔒 Fermeture du ticket + sauvegarde...");

        // 📄 génération HTML transcript
        const transcript = await discordTranscripts.createTranscript(m.channel, {
            limit: -1,
            returnType: "attachment",
            fileName: `ticket-${m.channel.id}.html`,
            saveImages: true
        });

        // 📤 log channel
        const log = await m.guild.channels.fetch(config.LOG_CHANNEL_ID).catch(() => null);

        if (log) {
            await log.send({
                content: `📄 Transcript du ticket fermé par <@${m.author.id}>`,
                files: [transcript]
            });
        }

        // 🧹 delete salon après délai
        setTimeout(() => {
            m.channel.delete().catch(() => {});
        }, 2000);

    } catch (err) {
        console.log("Transcript error:", err);
    }

});

};