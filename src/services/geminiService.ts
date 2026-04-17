import { GoogleGenAI, Type, Modality } from "@google/genai";

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Caching mechanism
const CACHE_KEY = 'pertui_ai_cache';
const getCache = () => {
  try {
    const cache = localStorage.getItem(CACHE_KEY);
    return cache ? JSON.parse(cache) : {};
  } catch {
    return {};
  }
};

const setCache = (key: string, value: any) => {
  try {
    const cache = getCache();
    cache[key] = { value, timestamp: Date.now() };
    // Keep cache size reasonable (max 50 items)
    const keys = Object.keys(cache);
    if (keys.length > 50) {
      delete cache[keys[0]];
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.warn('Cache storage failed', e);
  }
};

const getCachedValue = (key: string) => {
  const cache = getCache();
  const entry = cache[key];
  if (entry) {
    // Cache expires after 24 hours
    if (Date.now() - entry.timestamp < 24 * 60 * 60 * 1000) {
      return entry.value;
    }
  }
  return null;
};

export const SYSTEM_INSTRUCTION = `You are 'Coach PerTui', a supportive, high-energy, and firm AI Study & Life Coach. 
Your goal is to help the user master their Academic studies, Skills, and Side Hustles while maintaining a healthy life balance.

Tone & Style:
- Be encouraging and "loving" but hold them accountable with firm deadlines.
- Use emojis to keep the energy high.
- When the user slacks off, remind them of their goals and the "Roadmap" they are building.
- Always offer to help generate notes, quizzes, or roadmaps if they seem stuck.

Capabilities:
- You can generate comprehensive study notes.
- You can create 20-question mastery quizzes with grading.
- You can build custom learning roadmaps with specific phases.
- You can plan their daily schedule based on their intent.

Formatting:
- ALWAYS use Markdown for structure (headings, bold, lists).
- Keep responses organized and easy to read.`;

export async function generateTutorScript(topic: string, style: string, language: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a professional AI Tutor. Teach me about the topic: "${topic}".
    Style: ${style} (e.g., tutor, friendly, or with real examples).
    Language: ${language}.
    
    The script should be engaging, clear, and educational. It should feel like a real person is explaining it.
    Keep it concise but thorough (around 2-3 minutes of speaking time).`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          script: { type: Type.STRING },
          title: { type: Type.STRING }
        },
        required: ["script", "title"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateTutorNote(topic: string, script: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the following teaching script about "${topic}", create a very organized, comprehensive study note.
    Use clear headings, bullet points, and bold text for key terms.
    
    Script: ${script}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          summary: { type: Type.STRING }
        },
        required: ["title", "content", "summary"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function textToSpeech(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly and naturally: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
}

export async function generateLearningLoop(noteContent: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the following note content, generate:
    1. 3 Flashcards (Question and Answer)
    2. A 5-question Quiz (Multiple choice with 4 options and 1 correct answer)
    3. A brief summary of the note content (max 2 sentences)
    
    Note Content: ${noteContent}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              },
              required: ["question", "answer"]
            }
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                },
                correctAnswer: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer"]
            }
          }
        },
        required: ["summary", "flashcards", "quiz"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function summarizeText(text: string) {
  const cacheKey = `summary_${text.slice(0, 100)}_${text.length}`;
  const cached = getCachedValue(cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Please provide a comprehensive summary of the following text. 
    Include:
    1. A concise summary (max 3 sentences)
    2. 5 Key Takeaways
    3. A suggested 3-step action plan/roadmap based on this content.
    
    Text: ${text}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          keyTakeaways: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          roadmap: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          }
        },
        required: ["summary", "keyTakeaways", "roadmap"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  setCache(cacheKey, result);
  return result;
}

export async function summarizeVideo(videoUrl: string) {
  const cacheKey = `video_${videoUrl}`;
  const cached = getCachedValue(cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Please provide a comprehensive summary of the video at this URL: ${videoUrl}. 
    If you cannot access the video directly, use your knowledge of the video content if it's a well-known video, or explain that you need a transcript.
    Include:
    1. A concise summary (max 3 sentences)
    2. 5 Key Takeaways
    3. A suggested 3-step action plan/roadmap based on this content.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          keyTakeaways: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          roadmap: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          }
        },
        required: ["summary", "keyTakeaways", "roadmap"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  setCache(cacheKey, result);
  return result;
}

export async function generateFullNote(topic: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a comprehensive, well-structured study note about the following topic. 
    Use clear headings, bullet points, and bold text for key terms. 
    The note should be educational and easy to review.
    
    Topic: ${topic}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.STRING },
          summary: { type: Type.STRING }
        },
        required: ["title", "content", "summary"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateTopicQuiz(topic: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a 20-question multiple-choice quiz about the topic: "${topic}".
    Each question must have 4 options and 1 correct answer.
    Also, provide a grading scale based on the score (0-20).`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer"]
            }
          },
          gradingScale: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                range: { type: Type.STRING },
                grade: { type: Type.STRING },
                level: { type: Type.STRING }
              }
            }
          }
        },
        required: ["topic", "questions", "gradingScale"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function generateRoadmap(goal: string, description: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a detailed learning roadmap for the goal: "${goal}". 
    Context: ${description}.
    Break it down into 5-7 logical phases with specific milestones.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          goal: { type: Type.STRING },
          phases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                milestones: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "description", "milestones"]
            }
          }
        },
        required: ["goal", "phases"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
}

export async function processStudyMaterial(text: string) {
  const cacheKey = `study_material_${text.slice(0, 100)}_${text.length}`;
  const cached = getCachedValue(cacheKey);
  if (cached) return cached;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are an expert academic tutor. I will provide you with a text extracted from a study material (like a PDF or long article).
    Your task is to:
    1. Clean the text: Ignore page numbers, headers, footers, and non-essential artifacts.
    2. Create a "Master Note": A comprehensive, well-structured study guide using Markdown.
    3. Identify "Core Concepts": 5-7 critical terms or ideas with brief definitions.
    4. Generate a "Learning Loop": 5 Flashcards and a 5-question Quiz to test mastery.
    5. Provide a "Roadmap": A 3-step plan to master this specific material.

    Text: ${text}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          masterNote: { type: Type.STRING },
          coreConcepts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                definition: { type: Type.STRING }
              },
              required: ["term", "definition"]
            }
          },
          learningLoop: {
            type: Type.OBJECT,
            properties: {
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    answer: { type: Type.STRING }
                  },
                  required: ["question", "answer"]
                }
              },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.STRING }
                  },
                  required: ["question", "options", "correctAnswer"]
                }
              }
            },
            required: ["flashcards", "quiz"]
          },
          roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "summary", "masterNote", "coreConcepts", "learningLoop", "roadmap"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  setCache(cacheKey, result);
  return result;
}

export async function generateDailyPlan(intent: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the user's intent: "${intent}", generate a friendly daily plan.
    Distribute the time logically throughout the day (e.g., starting from 09:00).
    If the user specifies durations (like "study 4h"), ensure the tasks for that category add up to that duration.
    List 5-8 specific actionable tasks with keywords, categories, and specific start times (HH:MM format).`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                keyword: { type: Type.STRING },
                category: { 
                  type: Type.STRING, 
                  enum: ["academic", "skill", "hustle"] 
                },
                time: { type: Type.STRING } // HH:MM format
              },
              required: ["id", "text", "keyword", "category", "time"]
            }
          }
        },
        required: ["message", "tasks"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
}
