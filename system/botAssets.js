import * as baileys from "@whiskeysockets/baileys";
import config from "../config.js";

export const BOT_NAME = config.BOT_NAME;
export const DEV = config.OWNER_NAME;
export const CHANNEL = config.CHANNEL;

export const IMAGES = {
  menu: config.MENU_IMAGE,
  support: config.SUPPORT_IMAGE,
  botinfo: config.BOTINFO_IMAGE,
  owner: config.OWNER_IMAGE,
  connect: config.CONNECT_IMAGE
};

export const AUDIOS = {
  menu: config.MENU_AUDIO,
  connect: config.CONNECT_AUDIO
};

const jidNormalizedUser = baileys.jidNormalizedUser;

function getPhoneJid(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  const raw = value.trim();

  if (raw.includes("@")) {
    if (typeof jidNormalizedUser !== "function") return null;

    const normalized = jidNormalizedUser(raw);
    return normalized.endsWith("@s.whatsapp.net") ? normalized : null;
  }

  const digits = raw.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;

  return `${digits}@s.whatsapp.net`;
}

function getConnectionDestination(session, sock) {
  const user = sock?.user || {};

  return (
    getPhoneJid(user.phoneNumber) ||
    getPhoneJid(user.id) ||
    (session?.method === "pair" ? getPhoneJid(session.phone) : null)
  );
}

/**
 * Envoie la notification THE PAIN MD au numéro du compte connecté.
 * Cette fonction est appelée lorsque Baileys signale connection: "open".
 */
export async function sendConnectionNotice(session, sock) {
  if (!session || !sock) return false;
  if (session.connectionNoticeSent) return true;

  if (session.connectionNoticePromise) {
    return session.connectionNoticePromise;
  }

  session.connectionNoticePromise = (async () => {
    const destination = getConnectionDestination(session, sock);

    if (!destination) {
      throw new Error(
        "Notification non envoyée : aucun JID de numéro WhatsApp valide n'est disponible."
      );
    }

    const method = session.method === "qr" ? "QR CODE" : "PAIR CODE";
    const mode = session.mode === "public" ? "PUBLIC" : "PRIVATE";
    const botName = BOT_NAME || "𝐓𝐇𝐄 𝐏𝐀𝐈𝐍 𝐌𝐃";
    const channel = CHANNEL || "";

    const message = [
      "╭━━━━━━━━━━━━━━━━━━━━╮",
      `      ☠️ ${botName} ☠️`,
      "╰━━━━━━━━━━━━━━━━━━━━╯",
      "",
      "⛓️ 𝐂𝐎𝐍𝐍𝐄𝐗𝐈𝐎𝐍 𝐑𝐄́𝐔𝐒𝐒𝐈𝐄",
      "",
      `Votre compte WhatsApp est maintenant connecté à ${botName}.`,
      "Le système est opérationnel.",
      "",
      "┌───〔 𝐒𝐓𝐀𝐓𝐔𝐓 〕",
      "│",
      "├─ ◈ Session : ACTIVE",
      `├─ ◈ Méthode : ${method}`,
      `├─ ◈ Mode : ${mode}`,
      "│",
      "└──────────────",
      "",
      "Votre session est prête à fonctionner.",
      ...(channel
        ? [
            "",
            "╭───〔 𝐂𝐀𝐍𝐀𝐋 𝐎𝐅𝐅𝐈𝐂𝐈𝐄𝐋 〕",
            "│",
            `╰─ ${channel}`
          ]
        : []),
      "",
      `> POWERED BY 🩸${DEV || "𝐓𝐇𝐄 𝐏𝐀𝐈𝐍"}🩸`
    ].join("\n");

    await sock.sendMessage(destination, { text: message });

    session.connectionNoticeSent = true;
    return true;
  })();

  try {
    return await session.connectionNoticePromise;
  } finally {
    session.connectionNoticePromise = null;
  }
}
