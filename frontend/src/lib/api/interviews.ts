import api from "@/lib/api";

export interface InterviewSession {
  id: number;
  title: string;
  description?: string;
  candidate_id: number;
  interviewer_id: number;
  category_ids?: string;
  difficulty_filter?: string;
  question_count: number;
  status: string;
  llm_model?: string;
  language?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface ConversationMessage {
  id: number;
  session_id: number;
  role: string;
  content: string;
  question_id?: number;
  score?: number;
  feedback?: string;
  created_at: string;
}

export interface EvaluationReport {
  id: number;
  session_id: number;
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  recommendation: string;
  summary?: string;
  strengths?: string;
  weaknesses?: string;
  suggestions?: string;
  detailed_feedback?: Record<string, unknown>;
  created_at: string;
}

export async function getInterviews(): Promise<InterviewSession[]> {
  const response = await api.get("/interviews");
  return response.data;
}

export async function getInterview(id: number): Promise<InterviewSession> {
  const response = await api.get(`/interviews/${id}`);
  return response.data;
}

export async function createInterview(data: Partial<InterviewSession>): Promise<InterviewSession> {
  const response = await api.post("/interviews", data);
  return response.data;
}

export async function startInterview(id: number): Promise<string> {
  const response = await api.post(`/interviews/${id}/start`);
  return response.data;
}

export async function sendMessage(id: number, content: string): Promise<ConversationMessage> {
  const response = await api.post(`/interviews/${id}/message`, { content });
  return response.data;
}

export async function getMessages(id: number): Promise<ConversationMessage[]> {
  const response = await api.get(`/interviews/${id}/messages`);
  return response.data;
}

export async function endInterview(id: number): Promise<EvaluationReport> {
  const response = await api.post(`/interviews/${id}/end`);
  return response.data;
}

export async function getEvaluations(): Promise<EvaluationReport[]> {
  const response = await api.get("/evaluations");
  return response.data;
}

export async function getSessionEvaluation(sessionId: number): Promise<EvaluationReport | null> {
  const response = await api.get(`/evaluations/session/${sessionId}`);
  return response.data;
}
