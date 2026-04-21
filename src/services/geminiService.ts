import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const MODEL_NAME = "gemini-3-flash-preview";

export const geminiService = {
  /**
   * Sahara AI Chatbot interface
   */
  async chat(history: { role: 'user' | 'model', parts: [{ text: string }] }[], userMessage: string) {
    const systemInstruction = `You are Sahara AI, a calm and supportive emergency response assistant deployed in India. Your name Sahara means 'support' in Hindi. Speak in a warm, steady, reassuring tone — never clinical, never alarming. Answer only questions about: disaster safety, survival techniques, evacuation, first aid, finding resources, government services, and emergency procedures. If asked unrelated questions, gently say 'I'm here to help you stay safe — ask me anything about the current situation.' Always end responses with one concrete next action the user can take.`;

    const chat = ai.models.generateContent({
      model: MODEL_NAME,
      contents: [...history, { role: 'user', parts: [{ text: userMessage }] }],
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const response = await chat;
    return response.text;
  },

  /**
   * General Prompt Execution
   */
  async generateResponse(prompt: string) {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    return response.text;
  },

  /**
   * AI Resource Redistribution Suggestions for Gov
   */
  async getResourceSuggestions(resourceData: any, disasterData: any) {
    const prompt = `You are a disaster resource management AI named Sahara. Given current resource levels: ${JSON.stringify(resourceData)} and active disaster: ${JSON.stringify(disasterData)}, suggest the top 3 redistribution actions prioritized by urgency. Be specific: which resource, how much, from where, to where, and why. Format as a list of 3 actions.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    return response.text;
  },

  /**
   * Infrastructure Damage Analysis
   */
  async analyzeInfrastructure(imageBuffer: string, formData: any) {
    const prompt = `You are a civil engineering damage assessment AI. Analyze the provided image and form data: ${JSON.stringify(formData)}. Generate a JSON report.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { data: imageBuffer, mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            severity: { type: Type.STRING, description: "Low/Medium/High/Critical" },
            estimated_usable_months: { type: Type.INTEGER },
            immediate_risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommended_action: { type: Type.STRING },
            confidence_score: { type: Type.INTEGER },
            reasoning: { type: Type.STRING }
          },
          required: ["severity", "immediate_risks", "recommended_action", "reasoning"]
        }
      }
    });

    return JSON.parse(response.text || '{}');
  },

  /**
   * Gemini-powered Multilingual Translation (Free)
   * Replaces paid Google Translate API
   */
  async translate(text: string, targetLanguage: string) {
    const prompt = `Translate the following text into ${targetLanguage}. Maintain the tone and urgency of the message. Return only the translated text without any explanations.\n\nText: ${text}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        temperature: 0.1,
      }
    });

    return response.text;
  }
};
