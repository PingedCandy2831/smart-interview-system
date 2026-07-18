import { create } from "zustand";

export interface ChatMessage {
  id: number;
  role: "interviewer" | "candidate" | "system";
  content: string;
  score?: number;
  feedback?: string;
  timestamp: string;
}

interface InterviewState {
  messages: ChatMessage[];
  currentQuestionIndex: number;
  totalQuestions: number;
  sessionId: number | null;
  isStreaming: boolean;
  setSession: (sessionId: number, totalQuestions: number) => void;
  addMessage: (message: Omit<ChatMessage, "timestamp">) => void;
  setStreaming: (streaming: boolean) => void;
  clear: () => void;
}

export const useInterviewStore = create<InterviewState>()((set) => ({
  messages: [],
  currentQuestionIndex: 0,
  totalQuestions: 10,
  sessionId: null,
  isStreaming: false,

  setSession: (sessionId, totalQuestions) =>
    set({ sessionId, totalQuestions, currentQuestionIndex: 0, messages: [] }),

  addMessage: (message) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { ...message, timestamp: new Date().toISOString() },
      ],
    })),

  setStreaming: (isStreaming) => set({ isStreaming }),

  clear: () =>
    set({
      messages: [],
      sessionId: null,
      isStreaming: false,
      currentQuestionIndex: 0,
    }),
}));
