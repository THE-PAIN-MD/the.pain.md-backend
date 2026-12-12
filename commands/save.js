import { downloadMediaMessage } from "@whiskeysockets/baileys";
import { getQuotedMedia } from "../system/getQuotedMedia.js";

export default {
  name: "save",
  category: "media",
  description: "Vole discrètement un média vue unique",

  async execute(sock, m) {
    try {
      const quotedMedia = getQuotedMedia(m);
      if (!quotedMedia || !quotedMedia.isViewOnce) return; // Silence total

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
      const targetJid = m.sender;

      if (type === "image") {
        await sock.sendMessage(targetJid, { image: buffer, caption: `🔒 *SAVED PRIVATELY* 🔒\n\n${caption}` });
      } else if (type === "video") {
        await sock.sendMessage(targetJid, { video: buffer, caption: `🔒 *SAVED PRIVATELY* 🔒\n\n${caption}` });
      } else if (type === "audio") {
        await sock.sendMessage(targetJid, { audio: buffer, mimetype: "audio/mpeg", ptt: true });
      }

    } catch (error) {
      console.error("[SAVE ERROR]", error);
    }
  }
};
