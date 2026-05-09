const ticket = require("../handlers/ticketHandler");
const verify = require("../handlers/verifyHandler");

module.exports = (client) => {

client.on("interactionCreate", async (i) => {

    try {

        if (i.isButton()) {

            if (
                i.customId === "setup_verify_panel" ||
                i.customId === "request_verify" ||
                i.customId.startsWith("verify_")
            ) {
                return verify.handle(i);
            }

            if (i.customId.startsWith("accept_") || i.customId.startsWith("deny_")) {
                return ticket.handle(i);
            }

            if (i.customId === "open_ticket") {
                return ticket.openModal(i);
            }
        }

        if (i.isModalSubmit()) {
            return ticket.submit(i);
        }

    } catch (err) {
        console.log("Interaction error:", err);
    }

});

};