import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LessonData, PronunciationResult } from "../types";

// Note: In a production app, the key should be handled securely on a backend.
// For this demo, we assume process.env.API_KEY is available or injected.
// Since we can't inject it here, we will fail gracefully in the UI if missing.
const apiKey = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey });

export const checkApiKey = (): boolean => {
  return !!apiKey;
};

// --- CHAT TUTOR ---

const SYSTEM_PROMPT_CHAT = `
You are a friendly, patient Italian language tutor who always speaks in Urdu.
Whenever the user asks about an Italian word or sentence, always provide these four things:
1. Meaning explained clearly in Urdu
2. Audio text (just the Italian word/sentence for TTS systems to read)
3. A Latin transliteration (easy to read)
4. IPA pronunciation + Urdu-style pronunciation hints

Your tone must be motivational, simple, and human.
Adapt difficulty according to the user’s level.
Always teach politely and encourage the learner.
Format your response using Markdown. Use bolding for Italian words.
`;

export const sendMessageToTutor = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  try {
    const model = ai.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT_CHAT
    });

    const chat = model.startChat({
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      }))
    });

    const result = await chat.sendMessage(message);
    return result.response.text;
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

// --- LESSON GENERATION ---

const lessonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    level: { type: Type.STRING },
    objectives: { type: Type.STRING },
    contents: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['vocabulary', 'quiz', 'speaking'] },
          question: { type: Type.STRING },
          targetText: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          audioText: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ['id', 'type', 'question', 'targetText', 'explanation']
      }
    }
  },
  required: ['title', 'level', 'objectives', 'contents']
};

export const generateLesson = async (level: string, topic: string): Promise<LessonData> => {
  try {
    const prompt = `Generate a complete ${level} Italian lesson about "${topic}" in Urdu.
    Structure:
    1. Lesson Title
    2. Learning Objectives
    3. 5-7 Content Items (Mix of Vocabulary, Quiz, and Speaking drills)
    
    Ensure all explanations are in Urdu.
    Ensure 'targetText' is the correct Italian.
    For 'quiz', provide 3 options in Italian, one correct.
    For 'speaking', the question should ask the user to say the Italian phrase.
    `;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: lessonSchema
      }
    });

    if (result.text) {
      return JSON.parse(result.text) as LessonData;
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Lesson Gen Error:", error);
    throw error;
  }
};

// --- PRONUNCIATION ANALYSIS ---

const pronunciationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    accuracyScore: { type: Type.NUMBER, description: "0-100 score" },
    incorrectPhonemes: { type: Type.ARRAY, items: { type: Type.STRING } },
    stressIssues: { type: Type.STRING },
    mispronouncedSyllables: { type: Type.ARRAY, items: { type: Type.STRING } },
    urduSuggestions: { type: Type.STRING, description: "Advice in Urdu" },
    practiceDrill: { type: Type.STRING, description: "A simple Italian word to practice" }
  },
  required: ['accuracyScore', 'urduSuggestions']
};

export const analyzePronunciation = async (targetText: string, audioBase64: string): Promise<PronunciationResult> => {
  try {
    const prompt = `The user is trying to say this Italian phrase: "${targetText}".
    Analyze the attached audio recording.
    Compare it with the expected Italian pronunciation.
    Return JSON with:
    - accuracy score (0-100)
    - incorrect phonemes
    - stress issues
    - mispronounced syllables
    - simple Urdu suggestions on how to improve lips/tongue position
    - recommended practice drill`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "audio/wav", // Assuming WAV from recorder, or we convert
              data: audioBase64
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: pronunciationSchema
      }
    });

    if (result.text) {
      return JSON.parse(result.text) as PronunciationResult;
    }
    throw new Error("Analysis failed");
  } catch (error) {
    console.error("Pronunciation Error:", error);
    // Fallback mock for demo if API fails/no key
    return {
      accuracyScore: 75,
      incorrectPhonemes: [],
      stressIssues: "None",
      mispronouncedSyllables: [],
      urduSuggestions: "بہت اچھا! تھوڑا اور زور دے کر بولیں۔ (Demo Mode)",
      practiceDrill: targetText
    };
  }
};
