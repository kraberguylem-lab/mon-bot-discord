const config = require("../config");
const cache = require("../cache");

const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const cooldown = new Map();

module.exports = {

    openModal: async (i) => {

        const modal = new ModalBuilder()
            .setCustomId("ticket_modal")
            .setTitle("Créer un ticket");

        const input = new TextInputBuilder()
            .setCustomId("reason")
            .setLabel("Ton problème")
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(input)
        );

        return i.showModal(modal);
    },

    submit: async (i) => {

        const now = Date.now();
        const cd = cooldown.get(i.user.id);

        // ⏳ cooldown avec timer
        if (cd && now < cd) {

            const remaining = Math.ceil((cd - now) / 1000);

            return i.reply({
                content: `⏳ Cooldown actif : ${remaining}s`,
                ephemeral: true
            });
        }

        cooldown.set(i.user.id, now + 60000);

        const reason = i.fields.getTextInputValue("reason");

        // ❌ validation min 10 caractères
        if (reason.trim().length < 10) {
            return i.reply({
                content: "❌ Ton message doit contenir au minimum 10 caractères.",
                ephemeral: true
            });
        }

        // 📩 MESSAGE STAFF (PROPRE + SANS IMAGE)
        await cache.channels.staff.send({
            content:
`📨 NOUVEAU TICKET

👤 Utilisateur : <@${i.user.id}>
🆔 ID : ${i.user.id}
⏰ Heure : <t:${Math.floor(Date.now() / 1000)}:F>

💬 Raison :
${reason}`,

            components: [
                new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`accept_${i.user.id}`)
                        .setLabel("✔ Accepter")
                        .setStyle(ButtonStyle.Success),

                    new ButtonBuilder()
                        .setCustomId(`deny_${i.user.id}`)
                        .setLabel("❌ Refuser")
                        .setStyle(ButtonStyle.Danger)
                )
            ]
        });

        return i.reply({
            content: "✔ Ticket envoyé au staff",
            ephemeral: true
        });
    },

    handle: async (i) => {

        if (i.customId.startsWith("accept_")) {

            await i.deferUpdate();

            const id = i.customId.split("_")[1];

            const channel = await i.guild.channels.create({
                name: `ticket-${id}`,
                type: 0,
                parent: config.CATEGORY_ID,
                permissionOverwrites: [
                    {
                        id: i.guild.id,
                        deny: ["ViewChannel"]
                    },
                    {
                        id,
                        allow: ["ViewChannel", "SendMessages"]
                    }
                ]
            });

            // 🎫 MESSAGE DANS LE TICKET
            await channel.send(
`🎫 Ticket de <@${id}>

📝 Merci de décrire ton problème si besoin.
🔒 Pour fermer le ticket, utilise : \`!close\``);

            return i.message.delete().catch(() => {});
        }

        if (i.customId.startsWith("deny_")) {

            await i.deferUpdate();

            return i.message.delete().catch(() => {});
        }
    }
};