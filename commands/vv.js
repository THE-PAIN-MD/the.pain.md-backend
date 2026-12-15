import { downloadMediaMessage } from "@whiskeysockets/baileys";

export default {
  name: "vv",
  category: "media",
  description: "Extrait les vues uniques en ignorant le handler",

  async execute(sock, m) {
    try {
      // On récupère le message BRUT avant que le handler ne le déforme
      const mRaw = m.raw || m; 
      const contextInfo = mRaw.message?.extendedTextMessage?.contextInfo || 
                           mRaw.message?.imageMessage?.contextInfo || 
                           mRaw.message?.videoMessage?.contextInfo;

      const quotedMessage = contextInfo?.quotedMessage;

      if (!quotedMessage) return m.reply("❌ Réponds à un message, vermine !");

      // On cherche le contenu ViewOnce dans le message cité
      const viewOnce = quotedMessage.viewOnceMessage || 
                       quotedMessage.viewOnceMessageV2 || 
                       quotedMessage.viewOnceMessageV2Extension;

      if (!viewOnce) return m.reply("❌ Ce n'est pas un média 'vue unique'. Arrête de m'ennuyer !");

      const actualMsg = viewOnce.message;
      const mediaKey = Object.keys(actualMsg).find(key => 
        ["imageMessage", "videoMessage", "audioMessage"].includes(key)
      );

      if (!mediaKey) return m.reply("❌ Média non supporté ou corrompu.");

      // Construction de l'objet pour Baileys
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

      if (mediaKey === "imageMessage") {
        await sock.sendMessage(m.chat, { image: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (mediaKey === "videoMessage") {
        await sock.sendMessage(m.chat, { video: buffer, caption: `🩸 *VV EXTRACTED* 🩸\n\n${caption}` }, { quoted: m });
      } else if (mediaKey === "audioMessage") {
        await sock.sendMessage(m.chat, { audio: buffer, mimetype: "audio/mpeg", ptt: true }, { quoted: m });
      }

    } catch (error) {
      console.error("[VV ERROR]", error);
      return m.reply("☠️ Erreur fatale lors de l'extraction.");
    }
  }
};
