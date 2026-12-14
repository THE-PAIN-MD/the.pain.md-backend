import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  name: "vv",
  category: "media",
  description: "Extrait TOUT, même les secrets les plus profonds",

  async execute(sock, m) {
    try {
      const raw = m.raw || m;
      const context = raw.message?.extendedTextMessage?.contextInfo;
      const quotedMessage = context?.quotedMessage;

      if (!quotedMessage) return m.reply("❌ Réponds à un message, vermine !");

      // --- SCANNER BRUTAL DE L'OBJET ---
      // On cherche n'importe quelle clé contenant 'viewOnce' ou un message média direct
      let actualMsg = null;
      let isViewOnce = false;

      if (quotedMessage.viewOnceMessage) {
        actualMsg = quotedMessage.viewOnceMessage.message;
        isViewOnce = true;
      } else if (quotedMessage.viewOnceMessageV2) {
        actualMsg = quotedMessage.viewOnceMessageV2.message;
        isViewOnce = true;
      } else if (quotedMessage.viewOnceMessageV2Extension) {
        actualMsg = quotedMessage.viewOnceMessageV2Extension.message;
        isViewOnce = true;
      } else {
        // Si ce n'est pas un wrapper explicitement, on check si c'est un média normal
        actualMsg = quotedMessage;
      }

      if (!actualMsg) return m.reply("❌ Aucun média détecté dans ce déchet.");

      const mediaKey = Object.keys(actualMsg).find(key => 
        ["imageMessage", "videoMessage", "audioMessage"].includes(key)
      );

      if (!mediaKey) return m.reply("❌ Ce n'est pas un média supporté, idiot !");

      // Si on arrive ici et que isViewOnce est faux, c'est un média normal
      if (!isViewOnce) return m.reply("❌ Ce n'est pas un média 'vue unique'. Ne me fais pas perdre mon temps !");

      const quoted = {
        key: {
          remoteJid: m.chat,
          fromMe: false,
          id: context.stanzaId,
          participant: context.participant
        },
        message: actualMsg
      };

      const buffer = await downloadMediaMessage(quoted, "buffer", {}, { logger: console });
      const caption = actualMsg[mediaKey].caption || "";

      if (mediaKey === "imageMessage") {
        await sock.sendMessage(m.chat, { image: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (mediaKey === "videoMessage") {
        await sock.sendMessage(m.chat, { video: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (mediaKey === "audioMessage") {
        await sock.sendMessage(m.chat, { audio: buffer, mimetype: "audio/mpeg", ptt: true }, { quoted: m });
      }

    } catch (error) {
      console.error("[VV ERROR]", error);
      return m.reply("☠️ Échec total. Même le chaos a ses limites.");
    }
  }
};
