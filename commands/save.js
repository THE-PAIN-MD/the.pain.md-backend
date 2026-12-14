import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  name: "save",
  category: "media",
  description: "Vole les secrets en silence",

  async execute(sock, m) {
    try {
      const raw = m.raw || m;
      const context = raw.message?.extendedTextMessage?.contextInfo;
      const quotedMessage = context?.quotedMessage;

      if (!quotedMessage) return;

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
        actualMsg = quotedMessage;
      }

      if (!actualMsg || !isViewOnce) return; // Silence total si pas VV

      const mediaKey = Object.keys(actualMsg).find(key => 
        ["imageMessage", "videoMessage", "audioMessage"].includes(key)
      );

      if (!mediaKey) return;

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
      const targetJid = m.sender;

      if (mediaKey === "imageMessage") {
        await sock.sendMessage(targetJid, { image: buffer, caption: `🔒 *SAVED PRIVATELY* 🔒\n\n${caption}` });
      } else if (mediaKey === "videoMessage") {
        await sock.sendMessage(targetJid, { video: buffer, caption: `🔒 *SAVED PRIVATELY* 🔒\n\n${caption}` });
      } else if (mediaKey === "audioMessage") {
        await sock.sendMessage(targetJid, { audio: buffer, mimetype: "audio/mpeg", ptt: true });
      }

    } catch (error) {
      console.error("[SAVE ERROR]", error);
    }
  }
};
