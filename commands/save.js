import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  name: "save",
  category: "media",
  description: "Vole en silence",

  async execute(sock, m) {
    try {
      const mRaw = m.raw || m; 
      const contextInfo = mRaw.message?.extendedTextMessage?.contextInfo || 
                           mRaw.message?.imageMessage?.contextInfo || 
                           mRaw.message?.videoMessage?.contextInfo;

      const quotedMessage = contextInfo?.quotedMessage;
      if (!quotedMessage) return;

      const viewOnce = quotedMessage.viewOnceMessage || 
                       quotedMessage.viewOnceMessageV2 || 
                       quotedMessage.viewOnceMessageV2Extension;

      if (!viewOnce) return; // Silence total

      const actualMsg = viewOnce.message;
      const mediaKey = Object.keys(actualMsg).find(key => 
        ["imageMessage", "videoMessage", "audioMessage"].includes(key)
      );

      if (!mediaKey) return;

      const quoted = {
        key: {
          remoteJid: m.chat,
          fromMe: false,
          id: contextInfo.stanzaId,
          participant: contextInfo.participant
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
