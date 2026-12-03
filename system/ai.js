export function createAICommand({
  name,
  description,
  instruction,
  usage
}) {
  return {
    name,
    category: "AI",
    description,

    async execute(sock, m, args) {
      const input = args.join(" ").trim();

      if (!input) {
        return m.reply(`❌ Utilisation : ${usage}`);
      }

      const apiKey = process.env.AI_API_KEY?.trim();
      const baseURL = process.env.AI_BASE_URL?.trim();
      const model = process.env.AI_MODEL?.trim();

      if (!apiKey || !baseURL || !model) {
        return m.reply(
          "❌ L'IA n'est pas configurée. Vérifie les variables API dans Render."
        );
      }

      const cleanBaseURL = baseURL.replace(/\/+$/, "");

      const endpoint = cleanBaseURL.endsWith("/chat/completions")
        ? cleanBaseURL
        : `${cleanBaseURL}/chat/completions`;

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content: instruction
              },
              {
                role: "user",
                content: input
              }
            ],
            temperature: 0.7
          }),
          signal: AbortSignal.timeout(60000)
        });

        const raw = await response.text();

        let data;

        try {
          data = JSON.parse(raw);
        } catch {
          data = { error: { message: raw.slice(0, 500) } };
        }

        if (!response.ok) {
          console.error("AI API ERROR:", {
            status: response.status,
            endpoint,
            model,
            error: data
          });

          if (response.status === 401 || response.status === 403) {
            return m.reply(
              "❌ La clé API IA est refusée. Vérifie AI_API_KEY dans Render."
            );
          }

          if (response.status === 404) {
            return m.reply(
              "❌ Modèle IA ou adresse API introuvable (404). Vérifie AI_BASE_URL et AI_MODEL dans Render."
            );
          }

          if (response.status === 429) {
            return m.reply(
              "⏳ Le service IA est momentanément limité. Réessaie dans quelques instants."
            );
          }

          return m.reply(
            `❌ Service IA indisponible (erreur ${response.status}).`
          );
        }

        const answer = data.choices?.[0]?.message?.content;

        if (typeof answer !== "string" || !answer.trim()) {
          console.error("AI EMPTY RESPONSE:", data);

          return m.reply(
            "❌ Le service IA n'a retourné aucune réponse exploitable."
          );
        }

        const output = answer.trim().length > 3500
          ? answer.trim().slice(0, 3450) + "\n\n… Réponse raccourcie."
          : answer.trim();

        await m.reply(
          `╭─❖ 🧠 𝐓𝐇𝐄 𝐏𝐀𝐈𝐍 𝐀𝐈 ❖─╮\n\n${output}\n\n╰─────────────❖`
        );

      } catch (error) {
        console.error("AI COMMAND ERROR:", error);

        if (error.name === "TimeoutError") {
          return m.reply(
            "⏳ Le service IA met trop de temps à répondre. Réessaie."
          );
        }

        await m.reply(
          "❌ Impossible de contacter le service IA. Vérifie la connexion du serveur."
        );
      }
    }
  };
}
