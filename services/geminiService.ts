import { GoogleGenAI, Type } from "@google/genai";
import { RealmLevel } from "../types";
import { REALM_NAMES } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const modelName = 'gemini-3-flash-preview';

export const generateBreakthroughStory = async (
  currentRealm: RealmLevel,
  success: boolean
): Promise<string> => {
  try {
    const realmName = REALM_NAMES[currentRealm];
    const targetRealmName = REALM_NAMES[currentRealm + 1] || "Unknown";
    const prompt = `
      Write a short, dramatic, 2-sentence description of a cultivator attempting to break through from ${realmName} to ${targetRealmName}.
      Context: Xianxia/Wuxia novel style.
      Outcome: ${success ? "SUCCESSful breakthrough" : "FAILED breakthrough (backlash)"}.
      Keep it mystical and atmospheric.
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });

    return response.text || (success ? "You gathered your Qi and broke through!" : "Your Qi became chaotic and you failed.");
  } catch (error) {
    console.error("Gemini Error:", error);
    return success ? "The heavens resonate with your power. Success!" : "You cough up blood. Failure.";
  }
};

export const generateEncounter = async (
  realm: RealmLevel
): Promise<{ description: string; enemyName: string; win: boolean; damage: number }> => {
  try {
    const realmName = REALM_NAMES[realm];
    
    // Using structured output for game logic integration
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Generate a random encounter for a cultivator at the ${realmName} stage. 
      It should be a fight against a spirit beast or rogue cultivator.
      Decide if the player wins or loses based on a 70% win rate chance roughly (but you decide).
      Return JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING, description: "2 sentences describing the enemy and the clash." },
            enemyName: { type: Type.STRING, description: "Name of the beast or enemy." },
            win: { type: Type.BOOLEAN, description: "True if player wins, false if player loses." },
            damage: { type: Type.INTEGER, description: "Damage taken by player (10-50)." }
          },
          required: ["description", "enemyName", "win", "damage"]
        }
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response text");
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini Encounter Error:", error);
    return {
      description: "You stumbled upon a wild Spirit Rat. It bit you.",
      enemyName: "Spirit Rat",
      win: true,
      damage: 10
    };
  }
};

export const generateInsight = async (realm: RealmLevel): Promise<string> => {
  try {
     const prompt = `Give a short (1 sentence) profound Daoist philosophical insight suitable for a cultivator at ${REALM_NAMES[realm]}.`;
     const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text || "The Dao that can be told is not the eternal Dao.";
  } catch (e) {
    return "Meditate on your breath.";
  }
};
