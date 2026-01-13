
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionType, Exam, FileData } from "./types";
import { ExamCustomization } from "./components/ExamSettings";

const API_KEY = process.env.API_KEY || "";

export async function generateExamFromContent(files: FileData[], customization?: ExamCustomization): Promise<Exam> {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Prepare contents for Gemini
  // We send the file data (images) and a prompt
  const parts = files.map(file => ({
    inlineData: {
      mimeType: file.type,
      data: file.data.split(',')[1] // Extract base64 part
    }
  }));

  const defaultCustomization: ExamCustomization = {
    questionCount: 10,
    questionTypes: { mcq: 60, short: 30, essay: 10 },
    difficulty: 'medium'
  };

  const settings = customization || defaultCustomization;
  const mcqCount = Math.round((settings.questionTypes.mcq / 100) * settings.questionCount);
  const shortCount = Math.round((settings.questionTypes.short / 100) * settings.questionCount);
  const essayCount = settings.questionCount - mcqCount - shortCount;

  const promptPart = {
    text: `Analyze the provided study materials and generate a professional mock exam with the following specifications:

EXAM REQUIREMENTS:
- Total Questions: ${settings.questionCount}
- Question Distribution:
  * Multiple Choice Questions (MCQ): ${mcqCount} questions (${settings.questionTypes.mcq}%)
  * Short Answer Questions: ${shortCount} questions (${settings.questionTypes.short}%)
  * Essay Questions: ${essayCount} questions (${settings.questionTypes.essay}%)
- Difficulty Level: ${settings.difficulty}

INSTRUCTIONS:
1. Generate exactly ${settings.questionCount} questions following the distribution above
2. Ensure questions match the ${settings.difficulty} difficulty level
3. Questions should cover core concepts from the provided materials
4. For MCQs: Provide 4 options with one correct answer
5. For all questions: Include clear answers and detailed explanations

Focus on creating high-quality, educational questions that test understanding of the material.`
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: [...parts, promptPart] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          examTitle: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { 
                  type: Type.STRING, 
                  description: "Must be one of: MCQ, SHORT, ESSAY" 
                },
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Required only for MCQ"
                },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["type", "question", "answer", "explanation"]
            }
          }
        },
        required: ["examTitle", "questions"]
      }
    }
  });

  const rawJson = JSON.parse(response.text || "{}");
  
  return {
    id: crypto.randomUUID(),
    title: rawJson.examTitle || "Generated Exam",
    date: new Date().toISOString(),
    questions: rawJson.questions.map((q: any) => ({
      id: crypto.randomUUID(),
      type: q.type as QuestionType,
      question: q.question,
      options: q.options,
      answer: q.answer,
      explanation: q.explanation
    }))
  };
}
