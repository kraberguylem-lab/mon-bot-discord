const { createCanvas, loadImage } = require("canvas");
const { AttachmentBuilder } = require("discord.js");

module.exports = (client) => {

client.on("guildMemberAdd", async (member) => {

    try {

        const canvas = createCanvas(900, 300);
        const ctx = canvas.getContext("2d");

        // fond
        ctx.fillStyle = "#1e1e1e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // avatar membre
        const avatar = await loadImage(
            member.user.displayAvatarURL({
                extension: "png",
                size: 256
            })
        );

        // image droite
        const rightImage = await loadImage("./assets/pdp.jpeg");

        // ===== AVATAR ROND (GAUCHE) =====
        ctx.save();
        ctx.beginPath();
        ctx.arc(150, 150, 90, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(avatar, 60, 60, 180, 180);
        ctx.restore();

        // ===== IMAGE DROITE EN ROND =====
        ctx.save();
        ctx.beginPath();
        ctx.arc(750, 150, 90, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(rightImage, 660, 60, 180, 180);
        ctx.restore();

        // poignée de main
        ctx.font = "90px Arial";
        ctx.lineWidth = 8;
        ctx.strokeStyle = "black";
        ctx.strokeText("🤝", 380, 190);

        ctx.fillStyle = "white";
        ctx.fillText("🤝", 380, 190);

        const attachment = new AttachmentBuilder(
            canvas.toBuffer(),
            { name: "welcome.png" }
        );

        // ===== CHANNEL FIX =====
        const channel = member.guild.channels.cache.get("1484890718060417134");

        if (channel) {
            channel.send({
                content: `👋 Bienvenue <@${member.id}>`,
                files: [attachment]
            });
        }

    } catch (err) {
        console.log("WELCOME ERROR:", err);
    }

});

};