import { createAICommand } from "../system/ai.js";

export default createAICommand({
  name: "ai",
  description: "Discuter avec THE PAIN AI",
  usage: ".ai Bonjour, présente-toi",
  instruction: `
Tu es l'assistant principal de THE PAIN MD.
Tu aides avec les questions générales, les explications,
la programmation, les technologies et les problèmes quotidiens.
Tu privilégies les réponses exactes et pratiques.
`
});
