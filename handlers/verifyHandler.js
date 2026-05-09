const config = require("../config");
const {
    AttachmentBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require("discord.js");

module.exports = {

handle: async (i) => {

    // =========================
    // PANEL VERIFICATION (UNIQUE SOURCE)
    // =========================
    if (i.customId === "setup_verify_panel") {

        if (!i.member.permissions.has("Administrator")) return;

        const channel = i.guild.channels.cache.get("1484891026249486506");
        if (!channel) return;

        const file = new AttachmentBuilder("./assets/11_commandements.png");

        const embed = new EmbedBuilder()
            .setImage("attachment://11_commandements.png")
            .setColor("Green");

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("request_verify")
                .setLabel("Demander une vérification")
                .setStyle(ButtonStyle.Success)
        );

        return channel.send({
            embeds: [embed],
            files: [file],
            components: [row]
        });
    }

    // =========================
    // DEMANDE VERIF
    // =========================
  if (i.customId === "request_verify") {

    const staffChannel = i.guild.channels.cache.get("1502221883796619405");
    if (!staffChannel) {
        return i.reply({ content: "Salon introuvable", ephemeral: true });
    }

    await i.deferReply({ ephemeral: true });

    await staffChannel.send({
        content: `📩 Vérification demandée par <@${i.user.id}>`,
        files: ["./assets/11_commandements.png"],
        components: [
            {
                type: 1,
                components: [
                    {
                        type: 2,
                        style: 3,
                        label: "✔ Accepter",
                        custom_id: `verify_accept_${i.user.id}`
                    },
                    {
                        type: 2,
                        style: 4,
                        label: "❌ Refuser",
                        custom_id: `verify_deny_${i.user.id}`
                    }
                ]
            }
        ]
    });

    return i.editReply("✔ Demande envoyée au staff");
}

    // =========================
    // ACCEPT
    // =========================
    if (i.customId.startsWith("verify_accept_")) {

        const id = i.customId.split("_")[2];
        const member = await i.guild.members.fetch(id).catch(() => null);

        if (!member) return i.reply({ content: "Utilisateur introuvable", ephemeral: true });

        await member.roles.add(config.ROLE_ADD);
        await member.roles.remove(config.ROLE_REMOVE);

        return i.update({
            content: "✔ Utilisateur vérifié avec succès",
            components: []
        });
    }

    // =========================
    // DENY
    // =========================
    if (i.customId.startsWith("verify_deny_")) {

        const id = i.customId.split("_")[2];
        const member = await i.guild.members.fetch(id).catch(() => null);

        if (!member) return i.reply({ content: "Utilisateur introuvable", ephemeral: true });

        await member.kick();

        return i.update({
            content: "❌ Utilisateur refusé (kick effectué)",
            components: []
        });
    }

}

};