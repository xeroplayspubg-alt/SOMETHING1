// Fix: Provide full content for geminiService.ts to resolve module not found errors.
import { GoogleGenAI, GenerateContentResponse, Type } from '@google/genai';
import type { User, Task, StudyCircle, Message, StudyFlow, StudyFlowConfig, Flashcard, Note, QuizQuestion, ScreenAnalysis, StudyBuddyProfile } from '../types';

export const isMockMode = process.env.NODE_ENV !== 'production' || !process.env.API_KEY;

const apiKey = process.env.API_KEY;
if (!apiKey && !isMockMode) {
  throw new Error('API_KEY environment variable is not set');
}

const ai = isMockMode ? null : new GoogleGenAI({ apiKey });

const mockDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getMockAIStudySuggestion = async (): Promise<string> => {
    await mockDelay(1000);
    return "Based on your calculus homework, try using the Pomodoro technique for 25-minute focused study sessions to tackle derivatives.";
};

const mockFindCircles = async (searchTerm: string, circles: StudyCircle[]): Promise<string[]> => {
    await mockDelay(800);
    if (!searchTerm) return circles.map(c => c.id);
    const lowerCaseSearch = searchTerm.toLowerCase();
    return circles
        .filter(c => c.name.toLowerCase().includes(lowerCaseSearch) || c.description.toLowerCase().includes(lowerCaseSearch))
        .map(c => c.id);
};

const getMockAIResponse = async (input: string): Promise<Message> => {
    await mockDelay(1200);
    return {
        id: `ai-${Date.now()}`,
        authorId: 'ai',
        text: `I'm a mock AI. You asked about "${input}". I would normally give a very insightful answer here!`,
        timestamp: new Date().toISOString(),
        type: 'text',
    };
};

const mockGenerateStudyFlow = async (topic: string, config: StudyFlowConfig): Promise<StudyFlow> => {
    await mockDelay(1500);
    const tasks = Array.from({ length: config.durationDays }, (_, i) => ({
        id: `task-${i + 1}`,
        day: i + 1,
        title: `Day ${i + 1}: Introduction to ${topic}`,
        description: `Review the basic concepts and do some practice exercises.`,
        isCompleted: false,
        pomodoroSessions: 2,
        flashcardTopics: ['basics', 'key terms'],
    }));
    return {
        id: `flow-${Date.now()}`,
        title: `Study Plan for ${topic}`,
        tasks,
        createdAt: new Date().toISOString(),
    };
};

const mockGenerateFlashcards = async (topic: string, count: number): Promise<Flashcard[]> => {
    await mockDelay(1000);
    return Array.from({ length: count }, (_, i) => ({
        id: `fc-${i}`,
        question: `What is concept ${i + 1} in ${topic}?`,
        answer: `This is the detailed explanation for concept ${i + 1}.`,
    }));
};

const mockSummarizeNotes = async (notes: Note[]): Promise<string> => {
    await mockDelay(800);
    if (notes.length === 0) return "There are no notes to summarize.";
    return `Here's a summary of the latest notes:\n- The main topic seems to be about transformers and attention mechanisms.\n- There's a question about multi-head attention.\n- A suggestion was made to discuss positional encoding.`;
};

const mockGenerateQuiz = async (topic: string, count: number): Promise<QuizQuestion[]> => {
    await mockDelay(1200);
    return Array.from({ length: count }, (_, i) => ({
        id: `q-${i}`,
        question: `What is the most important aspect of ${topic} related to part ${i+1}?`,
        options: ['Option A', 'Option B', 'Correct Answer', 'Option D'],
        correctAnswer: 'Correct Answer',
        explanation: 'This is the right answer because of key reasons related to the topic.'
    }));
};

const mockAnalyzeScreen = async (imageDataUrl: string): Promise<ScreenAnalysis> => {
    await mockDelay(1500);
    const hasCode = imageDataUrl.includes('function') || imageDataUrl.includes('import');
    if (hasCode) {
        return {
            summary: "This screen shows a code editor with what appears to be JavaScript code, defining a React component.",
            codeSnippets: ["function Welcome(props) {\n  return <h1>Hello, {props.name}</h1>;\n}"],
            suggestedActions: [
                "Explain the role of 'props' in React.",
                "Generate flashcards for common React Hooks.",
                "Start a Pomodoro session to refactor this component."
            ]
        };
    }
    return {
        summary: "Looks like a slide deck about Neural Networks, covering layers, loss functions, and gradients.",
        codeSnippets: [],
        suggestedActions: [
            "Create 10 flashcards for 'activation functions'",
            "Generate a 30-minute Pomodoro focused on 'backpropagation'",
            "Ask AI for a one-paragraph explanation of 'gradient descent' for this slide"
        ],
    };
};

const getAIStudySuggestion = async (user: User, tasks: Task[], circles: StudyCircle[]): Promise<string> => {
    if (isMockMode || !ai) return getMockAIStudySuggestion();

    const prompt = `
        I am a student named ${user.name}. 
        My current tasks are: ${tasks.filter(t => !t.completed).map(t => t.title).join(', ')}.
        I am a member of these study circles: ${circles.map(c => c.name).join(', ')}.
        My study streak is ${user.streakDays} days.
        Give me one personalized, actionable, and encouraging study tip (max 30 words) to help me be productive today.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
};

const findCircles = async (searchTerm: string, circles: StudyCircle[]): Promise<string[]> => {
    if (isMockMode || !ai) return mockFindCircles(searchTerm, circles);

    const prompt = `
      You are a search function for a study group app.
      Given a user's query and a list of study circles, return a JSON array of the IDs of the most relevant circles.
      User Query: "${searchTerm}"
      Available Circles (JSON format):
      ${JSON.stringify(circles.map(c => ({ id: c.id, name: c.name, description: c.description })))}

      Return only a JSON array of strings, like ["circle-1", "circle-3"].
    `;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.STRING
                }
            }
        },
    });

    try {
        const jsonText = response.text.trim();
        const ids = JSON.parse(jsonText);
        return Array.isArray(ids) ? ids : [];
    } catch (e) {
        console.error("Failed to parse circle search response:", e);
        return mockFindCircles(searchTerm, circles);
    }
};

const getAIResponse = async (input: string, history: Message[]): Promise<Message> => {
    if (isMockMode || !ai) return getMockAIResponse(input);

    const formattedHistory = history.map(msg => ({
        role: msg.authorId === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
    }));
    
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: formattedHistory,
    });
    
    const response: GenerateContentResponse = await chat.sendMessage({ message: input });

    return {
        id: `ai-${Date.now()}`,
        authorId: 'ai',
        text: response.text,
        timestamp: new Date().toISOString(),
        type: 'text',
    };
};

const generateStudyFlow = async (topic: string, config: StudyFlowConfig): Promise<StudyFlow> => {
     if (isMockMode || !ai) return mockGenerateStudyFlow(topic, config);
    
    const prompt = `
        Create a detailed study plan for a student preparing for a topic: "${topic}".
        The plan should span ${config.durationDays} days.
        For each day, provide a list of tasks. Each task should have:
        - "title": a concise title for the task.
        - "description": a brief, one-sentence description of what to do.
        - "pomodoroSessions": a recommended number of 25-minute study sessions (1-3).
        - "flashcardTopics": an array of 1-2 keywords for topics to create flashcards for.
        
        The response must be a single JSON object with a "title" for the plan and a "tasks" array. Each object in the tasks array represents a task and must have "day", "title", "description", "pomodoroSessions", and "flashcardTopics" fields.
    `;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    tasks: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                day: { type: Type.NUMBER },
                                title: { type: Type.STRING },
                                description: { type: Type.STRING },
                                pomodoroSessions: { type: Type.NUMBER },
                                flashcardTopics: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["day", "title", "description", "pomodoroSessions", "flashcardTopics"]
                        }
                    }
                },
                required: ["title", "tasks"]
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        const parsedFlow = JSON.parse(jsonText);
        const tasksWithIds = parsedFlow.tasks.map((task: any, index: number) => ({
            ...task,
            id: `task-${Date.now()}-${index}`,
            isCompleted: false,
        }));

        return {
            id: `flow-${Date.now()}`,
            title: parsedFlow.title,
            tasks: tasksWithIds,
            createdAt: new Date().toISOString(),
        };
    } catch (e) {
        console.error("Failed to parse study flow response:", e);
        throw new Error("Could not generate the study plan. The AI returned an invalid format.");
    }
};

const generateFlashcards = async (topic: string, count: number): Promise<Flashcard[]> => {
    if (isMockMode || !ai) return mockGenerateFlashcards(topic, count);
    
    const prompt = `
        Generate ${count} flashcards for the topic "${topic}".
        Each flashcard should have a "question" and a concise "answer".
        Return a JSON array of objects, where each object has a "question" and "answer" key.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        answer: { type: Type.STRING }
                    },
                    required: ["question", "answer"]
                }
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        const flashcards = JSON.parse(jsonText);
        return flashcards.map((fc: any, index: number) => ({
            ...fc,
            id: `fc-${Date.now()}-${index}`,
        }));
    } catch (e) {
        console.error("Failed to parse flashcards response:", e);
        throw new Error("Could not generate flashcards. The AI returned an invalid format.");
    }
};

const summarizeNotes = async (notes: Note[]): Promise<string> => {
    if (isMockMode || !ai) return mockSummarizeNotes(notes);
    if (notes.length === 0) return "There are no notes to summarize.";

    const notesContent = notes.map(n => `- ${n.content}`).join('\n');
    const prompt = `
        Summarize the key points and any open questions from the following collaborative notes. 
        The summary should be concise and easy to read.
        Notes:
        ${notesContent}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
};

const generateQuiz = async (topic: string, count: number): Promise<QuizQuestion[]> => {
    if (isMockMode || !ai) return mockGenerateQuiz(topic, count);

    const prompt = `
      Generate a quiz with ${count} multiple-choice questions about "${topic}".
      For each question, provide:
      - "question": The question text.
      - "options": An array of 4 strings, one of which is the correct answer.
      - "correctAnswer": The string of the correct answer from the options array.
      - "explanation": A brief explanation of why the answer is correct.
      Return a JSON array of these question objects.
    `;

     const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correctAnswer: { type: Type.STRING },
                        explanation: { type: Type.STRING }
                    },
                    required: ["question", "options", "correctAnswer", "explanation"]
                }
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        const questions = JSON.parse(jsonText);
        return questions.map((q: any, index: number) => ({ ...q, id: `q-${Date.now()}-${index}` }));
    } catch (e) {
        console.error("Failed to parse quiz response:", e);
        throw new Error("Could not generate quiz. The AI returned an invalid format.");
    }
};

const analyzeScreen = async (imageDataUrl: string): Promise<ScreenAnalysis> => {
    if (isMockMode || !ai) return mockAnalyzeScreen(imageDataUrl);

    const getBase64FromDataUrl = (dataUrl: string): string => dataUrl.split(',')[1];

    const imagePart = {
        inlineData: {
            data: getBase64FromDataUrl(imageDataUrl),
            mimeType: 'image/jpeg',
        },
    };
    
    const prompt = `
        Analyze this screenshot from a study session. The user is sharing their screen in a collaborative study group.
        Provide the following in a JSON object:
        1. A brief "summary" (1-2 sentences) of what is on the screen.
        2. A "codeSnippets" array containing any detected code. If no code, return an empty array.
        3. A "suggestedActions" array with 3 actionable study prompts or questions related to the content on the screen.

        The response must be a single, valid JSON object with the keys "summary", "codeSnippets", and "suggestedActions".
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", // Multi-modal model
        contents: { parts: [{ text: prompt }, imagePart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    codeSnippets: { type: Type.ARRAY, items: { type: Type.STRING } },
                    suggestedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["summary", "codeSnippets", "suggestedActions"]
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (e) {
        console.error("Failed to parse screen analysis response:", e);
        throw new Error("Could not analyze the screen content.");
    }
};

const recommendStudyBuddies = async (userProfile: StudyBuddyProfile, allProfiles: StudyBuddyProfile[]): Promise<StudyBuddyProfile[]> => {
    if (isMockMode || !ai) {
        await mockDelay(700);
        const commonSubjects = (a: StudyBuddyProfile, b: StudyBuddyProfile): number => {
            if (!a.subjects || !b.subjects) return 0;
            return a.subjects.filter(s => b.subjects.includes(s)).length;
        };
        // Return a mock recommendation based on shared subjects.
        return allProfiles
            .filter(p => p.id !== userProfile.id)
            .sort((a, b) => commonSubjects(userProfile, b) - commonSubjects(userProfile, a))
            .slice(0, 5);
    }
    // In a real scenario, you would construct a detailed prompt for the Gemini API.
    // For now, we fall back to the mock implementation.
    return recommendStudyBuddies(userProfile, allProfiles);
};


export const geminiService = {
    getAIStudySuggestion,
    findCircles,
    getAIResponse,
    generateStudyFlow,
    generateFlashcards,
    summarizeNotes,
    generateQuiz,
    analyzeScreen,
    recommendStudyBuddies
};