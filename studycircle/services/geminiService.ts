// geminiService: lightweight frontend proxy to AI backend (mock-friendly)

// Allow using `process.env` in this file without requiring Node type defs in the frontend
declare const process: any;

import type { User, Task, StudyCircle, Message, StudyFlow, StudyFlowConfig, Flashcard, Note, QuizQuestion, ScreenAnalysis, StudyBuddyProfile } from '../types';

// Use Vite runtime env to decide whether to call the backend AI proxy.
// To enable: create `.env` in the project root (next to package.json) with:
// VITE_AI_BACKEND_URL=http://localhost:4000
// Then restart Vite. When present, the frontend will POST to that URL for AI calls.
const backendUrl: string | undefined = typeof import.meta !== 'undefined' ? (import.meta as any).env?.VITE_AI_BACKEND_URL : undefined;

export const isMockMode = !backendUrl;

// Frontend doesn't initialize server-only SDKs. The backend proxy (if present)
// will hold the real API key and talk to the provider.
const ai: any = null;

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

    // The current setup for Groq proxy does not directly use 'ai.models.generateContent'.
    // It uses 'callAI' from the backendUrl setup.
    // For this function, we will temporarily use a direct proxy call if not in mock mode.
    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error for study suggestion', err);
            throw err;
        }
    };

    try {
        const messages = [{ role: 'user', content: prompt }];
        const content = await callAI('chat', { messages }); // Using 'chat' type for general text generation

        return typeof content === 'string' ? content : JSON.stringify(content);
    } catch (e) {
        console.error('Failed to call backend proxy for study suggestion', e);
        return getMockAIStudySuggestion();
    }
};

const findCircles = async (searchTerm: string, circles: StudyCircle[]): Promise<string[]> => {
    if (isMockMode || !ai) return mockFindCircles(searchTerm, circles);

    // This function originally used ai.models.generateContent with config: { responseMimeType: "application/json" }.
    // With the Groq proxy, we send it as a regular chat message and parse the JSON string.
    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error for findCircles', err);
            throw err;
        }
    };

    const prompt = `
      You are a search function for a study group app.
      Given a user's query and a list of study circles, return a JSON array of the IDs of the most relevant circles.
      User Query: "${searchTerm}"
      Available Circles (JSON format):
      ${JSON.stringify(circles.map(c => ({ id: c.id, name: c.name, description: c.description })))}

      Return only a JSON array of strings, like ["circle-1", "circle-3"].
    `;
    
    try {
        const messages = [{ role: 'user', content: prompt }];
        const result = await callAI('chat', { messages });

        const jsonText = typeof result === 'string' ? result.trim() : JSON.stringify(result).trim();
        const ids = JSON.parse(jsonText);
        return Array.isArray(ids) ? ids : [];
    } catch (e) {
        console.error("Failed to parse circle search response:", e);
        return mockFindCircles(searchTerm, circles);
    }
};

const getAIResponse = async (input: string, history: Message[]): Promise<Message> => {
    // Universal proxy caller helper
    const base = backendUrl || 'http://localhost:4000';

    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error', err);
            throw err;
        }
    };

    if (isMockMode) return getMockAIResponse(input);

    try {
        const formattedHistory = history.map(h => ({ role: h.authorId === 'user' ? 'user' : 'assistant', content: h.text }));
        const messages = [...formattedHistory, { role: 'user', content: input }];
        const content = await callAI('chat', { messages });

        return {
            id: `ai-${Date.now()}`,
            authorId: 'ai',
            text: typeof content === 'string' ? content : JSON.stringify(content),
            timestamp: new Date().toISOString(),
            type: 'text',
        };
    } catch (e) {
        console.error('Failed to call backend chat proxy', e);
        return getMockAIResponse(input);
    }
};

const generateStudyFlow = async (topic: string, config: StudyFlowConfig): Promise<StudyFlow> => {
    if (isMockMode) return mockGenerateStudyFlow(topic, config);

    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, payload })
        });
        if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
        const data = await res.json();
        return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
    };

    try {
        const messages = [
            {
                role: 'system',
                content: `You are an expert study planner. Your task is to create a structured study flow.
                          Always respond with a single JSON object. The JSON should have a 'title' (string) for the study plan
                          and a 'tasks' (array of objects) field. Each task object in the array must have:
                          - 'id' (string, unique identifier)
                          - 'day' (number, representing the day of the study plan)
                          - 'title' (string, a concise title for the day's task)
                          - 'description' (string, a brief explanation of the task)
                          - 'pomodoroSessions' (number, recommended Pomodoro sessions, e.g., 1-4)
                          - 'flashcardTopics' (array of strings, key topics for flashcards for this day)
                          Do not include any other text or formatting outside the JSON object.`,
            },
            {
                role: 'user',
                content: `Create a ${config.durationDays}-day study flow for the topic: "${topic}".`,
            },
        ];

        const result = await callAI('flow', { messages });
        // Assume the backend returns a JSON string representing the flow; try to parse
        try {
            const parsed = typeof result === 'string' ? JSON.parse(result) : result;

            // Minimal normalization and ID generation if missing from AI (though AI should provide them now)
            const tasks = (parsed.tasks || []).map((t: any, i: number) => ({
                id: t.id || `task-${Date.now()}-${i}`,
                day: t.day || (i + 1),
                title: t.title || `Day ${i + 1}: ${topic} concepts`,
                description: t.description || `Review and practice ${topic} concepts for day ${i + 1}.`,
                isCompleted: false, // Always false when generated
                pomodoroSessions: t.pomodoroSessions || 1,
                flashcardTopics: t.flashcardTopics || [topic],
            }));

            return {
                id: parsed.id || `flow-${Date.now()}`, // AI can provide, or generate fallback
                title: parsed.title || `Study Plan for ${topic}`,
                tasks,
                createdAt: parsed.createdAt || new Date().toISOString(),
            } as StudyFlow;
        } catch (parseErr) {
            console.error('Failed to parse flow from AI response, attempting fallback to mock data:', parseErr, 'AI Response:', result);
            // As a fallback, return mock flow
            return mockGenerateStudyFlow(topic, config);
        }
    } catch (err) {
        console.error('generateStudyFlow error, attempting fallback to mock data:', err);
        return mockGenerateStudyFlow(topic, config);
    }
};

const generateFlashcards = async (topic: string, count: number): Promise<Flashcard[]> => {
    if (isMockMode) return mockGenerateFlashcards(topic, count);

    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, payload })
        });
        if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
        const data = await res.json();
        return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
    };

    try {
        const messages = [
            {
                role: 'system',
                content: `You generate flashcards. Always respond with a JSON array of flashcard objects.
                          Each flashcard object must have:
                          - 'id' (string, unique identifier)
                          - 'question' (string, the question for the flashcard)
                          - 'answer' (string, the answer to the question)
                          Do not include any other text or formatting outside the JSON array.`,
            },
            { role: 'user', content: `make ${count} flashcards about: ${topic}` }
        ];

        const result = await callAI('flashcards', { messages });
        try {
            const parsed = typeof result === 'string' ? JSON.parse(result) : result;
            return (parsed || []).map((fc: any, i: number) => ({ id: fc.id || `fc-${Date.now()}-${i}`, question: fc.question || fc.q || '', answer: fc.answer || fc.a || '' }));
        } catch (parseErr) {
            console.error('Failed to parse flashcards from AI response, attempting fallback to mock data:', parseErr, 'AI Response:', result);
            return mockGenerateFlashcards(topic, count);
        }
    } catch (err) {
        console.error('generateFlashcards error, attempting fallback to mock data:', err);
        return mockGenerateFlashcards(topic, count);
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

    // The current setup for Groq proxy does not directly use 'ai.models.generateContent'.
    // It uses 'callAI' from the backendUrl setup.
    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error for summarizeNotes', err);
            throw err;
        }
    };

    try {
        const messages = [{ role: 'user', content: prompt }];
        const content = await callAI('chat', { messages }); // Using 'chat' type for general text generation

        return typeof content === 'string' ? content : JSON.stringify(content);
    } catch (e) {
        console.error('Failed to call backend proxy for summarizeNotes', e);
        return mockSummarizeNotes(notes);
    }
};

const generateQuiz = async (topic: string, count: number): Promise<QuizQuestion[]> => {
    if (isMockMode || !ai) return mockGenerateQuiz(topic, count);

    // This function originally used ai.models.generateContent with config: { responseMimeType: "application/json" }.
    // With the Groq proxy, we send it as a regular chat message and parse the JSON string.
    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error for generateQuiz', err);
            throw err;
        }
    };

    const prompt = `
      Generate a quiz with ${count} multiple-choice questions about "${topic}".
      Always respond with a single JSON array of quiz question objects.
      For each question, provide:
      - "id": A unique string identifier.
      - "question": The question text.
      - "options": An array of 4 strings, one of which is the correct answer.
      - "correctAnswer": The string of the correct answer from the options array.
      - "explanation": A brief explanation of why the answer is correct.
      Do not include any other text or formatting outside the JSON array.
    `;

     try {
        const messages = [{ role: 'user', content: prompt }];
        const result = await callAI('chat', { messages });

        const jsonText = typeof result === 'string' ? result.trim() : JSON.stringify(result).trim();
        const questions = JSON.parse(jsonText);
        return questions.map((q: any, index: number) => ({ ...q, id: q.id || `q-${Date.now()}-${index}` }));
    } catch (e) {
        console.error("Failed to parse quiz response:", e);
        throw new Error("Could not generate quiz. The AI returned an invalid format.");
    }
};

const analyzeScreen = async (imageDataUrl: string): Promise<ScreenAnalysis> => {
    if (isMockMode || !ai) return mockAnalyzeScreen(imageDataUrl);

    // With Groq (text-only proxy) we currently fallback to mock behavior for images.
    console.warn("AnalyzeScreen is currently configured for text-only proxy. Falling back to mock image analysis.");
    return mockAnalyzeScreen(imageDataUrl);

    /*
    // Original (Gemini specific) logic if a multi-modal Groq model/proxy becomes available:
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
    */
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

    // Adapt to Groq proxy:
    const base = backendUrl || 'http://localhost:4000';
    const callAI = async (type: string, payload: any) => {
        try {
            const res = await fetch(`${base.replace(/\/$/, '')}/api/ai`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, payload })
            });
            if (!res.ok) throw new Error(`AI proxy returned ${res.status}`);
            const data = await res.json();
            return data?.choices?.[0]?.message?.content ?? data?.choices?.[0]?.text ?? '';
        } catch (err) {
            console.error('callAI error for recommendStudyBuddies', err);
            throw err;
        }
    };

    const userProfileString = JSON.stringify(userProfile);
    const allProfilesString = JSON.stringify(allProfiles.map(p => ({ id: p.id, name: p.name, subjects: p.subjects }))); // Simplify for prompt

    const prompt = `
        You are a study buddy recommendation system.
        Given a user's profile and a list of all available study buddy profiles, recommend up to 5 best matches.
        Base your recommendation on shared subjects, study goals, and interests.
        Return a JSON array of the recommended study buddy profile IDs (strings).

        User Profile:
        ${userProfileString}

        All Available Profiles:
        ${allProfilesString}

        Return only a JSON array of strings, like ["profile-a", "profile-c"].
    `;

    try {
        const messages = [{ role: 'user', content: prompt }];
        const result = await callAI('chat', { messages });

        const jsonText = typeof result === 'string' ? result.trim() : JSON.stringify(result).trim();
        const recommendedIds = JSON.parse(jsonText);

        if (Array.isArray(recommendedIds)) {
            // Filter and return the full profiles for the recommended IDs
            return allProfiles.filter(p => recommendedIds.includes(p.id));
        }
        console.error("AI returned invalid format for study buddy recommendations:", result);
        return recommendStudyBuddies(userProfile, allProfiles); // Fallback
    } catch (err) {
        console.error('recommendStudyBuddies error:', err);
        return recommendStudyBuddies(userProfile, allProfiles); // Fallback
    }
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