export default {
  name: "sudo",
  category: "owner",
  ownerOnly: true,
  description: "Ajouter un utilisateur SUDO",
  usage: ".sudo 243XXXXXXXXX",

  async execute(sock, m, args, sessionContext) {
    const number = String(args[0] || "").replace(/\D/g, "");

    if (!number || number.length < 7) {
      return m.reply("Utilisation : .sudo 243XXXXXXXXX");
    }

    const settings = sessionContext.settings;

    if (!(settings?.sudoUsers instanceof Set)) {
      return m.reply("❌ Système SUDO indisponible.");
    }

    if (settings.sudoUsers.has(number)) {
      return m.reply("⚠️ Ce numéro est déjà SUDO.");
    }

    settings.sudoUsers.add(number);

    if (typeof sessionContext.saveSettings === "function") {
      await sessionContext.saveSettings();
    }

    return m.reply(
      `╭─❖ 👑 SUDO AJOUTÉ ❖─╮\n\n` +
      `Numéro : ${number}\n` +
      `Statut : AUTORISÉ\n\n` +
      `╰─────────────❖`
    );
  }
};
