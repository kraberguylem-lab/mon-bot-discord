const cache = require("../cache");
const config = require("../config");
const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    AttachmentBuilder,
    EmbedBuilder
} = require("discord.js");
const { loadImage } = require("canvas");

module.exports = (client) => {

client.once("clientReady", async () => {

    console.log(`✅ Connecté : ${client.user.tag}`);

    try {

        // CACHE CHANNELS
        cache.channels.ticket = await client.channels.fetch(config.PANEL_CHANNEL_ID);
        cache.channels.verify = await client.channels.fetch(config.VERIFY_CHANNEL_ID);
        cache.channels.staff = await client.channels.fetch(config.STAFF_CHANNEL_ID);
        cache.channels.staffVerify = await client.channels.fetch(config.STAFF_VERIFY_CHANNEL);

        // PRELOAD IMAGE
        cache.images.pdp = await loadImage("./assets/pdp.jpeg");

        // 🎫 PANEL TICKET (INCHANGÉ)
        await cache.channels.ticket.send({
            content: "🎫 Clique pour ouvrir un ticket",
            components: [
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId("open_ticket")
                        .setLabel("Créer un ticket")
                        .setStyle(ButtonStyle.Primary)
                )
            ],
            files: ["./assets/ticket.jpeg"]
        });

        // 🔒 VERIFY PANEL (CORRIGÉ AVEC IMAGE)
        const file = new AttachmentBuilder("./assets/11_commandements.png");

        const embed = new EmbedBuilder()
            .setImage("attachment://11_commandements.png")
            .setColor("Green");

        // ⚠️ option sécurité : évite double panel
        const messages = await cache.channels.verify.messages.fetch({ limit: 10 });
        const alreadyExists = messages.find(m =>
            m.author.id === client.user.id &&
            m.components.length > 0
        );

        if (!alreadyExists) {
            await cache.channels.verify.send({
                embeds: [embed],
                files: [file],
                components: [
                    new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId("request_verify")
                            .setLabel("Demander une vérification")
                            .setStyle(ButtonStyle.Success)
                    )
                ]
            });
        }

    } catch (err) {
        console.log("READY ERROR:", err);
    }

});

};