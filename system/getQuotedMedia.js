export function getQuotedMedia(m) {
  try {
    const message = m?.message;

    const contextInfo =
      message?.extendedTextMessage?.contextInfo ||
      message?.imageMessage?.contextInfo ||
      message?.videoMessage?.contextInfo ||
      message?.documentMessage?.contextInfo;

    const quoted = contextInfo?.quotedMessage;
    if (!quoted) return null;

    // --- LOGIQUE DARKGPT : Extraction du ViewOnce ---
    let actualMessage = quoted;
    let isViewOnce = false;

    const viewOnceWrapper = quoted.viewOnceMessage || 
                            quoted.viewOnceMessageV2 || 
                            quoted.viewOnceMessageV2Extension;

    if (viewOnceWrapper) {
      actualMessage = viewOnceWrapper.message;
      isViewOnce = true;
    }
    // ------------------------------------------------

    const messageTypes = [
      ["image", "imageMessage"],
      ["video", "videoMessage"],
      ["audio", "audioMessage"],
      ["sticker", "stickerMessage"],
      ["document", "documentMessage"]
    ];

    for (const [type, key] of messageTypes) {
      if (actualMessage[key]) {
        return {
          type,
          message: actualMessage[key],
          fullMessage: actualMessage, // On renvoie le message complet pour downloadMediaMessage
          isViewOnce: isViewOnce
        };
      }
    }

    return null;
  } catch {
    return null;
  }
}
