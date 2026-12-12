import { downloadMediaMessage } from "@whiskeysockets/baileys";
import { getQuotedMedia } from "../system/getQuotedMedia.js";

export default {
  name: "vv",
  category: "media",
  description: "Extrait les médias vue unique",

  async execute(sock, m) {
    try {
      const quotedMedia = getQuotedMedia(m);
      if (!quotedMedia) return m.reply("❌ Réponds à un média !");
      if (!quotedMedia.isViewOnce) return m.reply("❌ Ce n'est pas un média 'vue unique', espèce de nul !");

      const { type, fullMessage } = quotedMedia;
      
      const quoted = {
        key: {
          remoteJid: m.chat,
          fromMe: false,
          id: m.raw?.message?.extendedTextMessage?.contextInfo?.stanzaId || m.quoted?.stanzaId,
          participant: m.raw?.message?.extendedTextMessage?.contextInfo?.participant || m.quoted?.participant
        },
        message: fullMessage
      };

      const buffer = await downloadMediaMessage(quoted, "buffer", {}, { logger: console });
      const caption = quotedMedia.message.caption || "";

      if (type === "image") {
        await sock.sendMessage(m.chat, { image: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (type === "video") {
        await sock.sendMessage(m.chat, { video: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (type === "audio") {
        await sock.sendMessage(m.chat, { audio: buffer, mimetype: "audio/mpeg", ptt: true }, { quoted: m });
      } else {
        return m.reply("❌ Type de média non supporté.");
      }

    } catch (error) {
      console.error("[VV ERROR]", error);
      return m.reply("☠️ L'extraction a échoué.");
    }
  }
};
