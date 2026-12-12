export default {
  name: "delsudo",
  category: "owner",
  ownerOnly: true,
  description: "Retirer un utilisateur SUDO",
  usage: ".delsudo 243XXXXXXXXX",

  async execute(sock, m, args, sessionContext) {
    const number = String(args[0] || "").replace(/\D/g, "");

    if (!number || number.length < 7) {
      return m.reply("Utilisation : .delsudo 243XXXXXXXXX");
    }

    const settings = sessionContext.settings;

    if (!(settings?.sudoUsers instanceof Set)) {
      return m.reply("❌ Système SUDO indisponible.");
    }

    if (!settings.sudoUsers.has(number)) {
      return m.reply("⚠️ Ce numéro n'est pas dans la liste SUDO.");
    }

    settings.sudoUsers.delete(number);

    if (typeof sessionContext.saveSettings === "function") {
      await sessionContext.saveSettings();
    }

    return m.reply(
      `╭─❖ 🩸 SUDO RETIRÉ ❖─╮\n\n` +
      `Numéro : ${number}\n` +
      `Statut : RÉVOQUÉ\n\n` +
      `╰─────────────❖`
    );
  }
};
