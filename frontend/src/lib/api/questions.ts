import api from "@/lib/api";

export interface Question {
  id: number;
  content: string;
  question_type: string;
  difficulty: string;
  category_id?: number;
  tags?: string;
  answer?: string;
  options?: string;
  correct_answer?: string;
  scoring_rubric?: string;
  created_by: number;
  created_at: string;
  updated_at: string;
  _category_name?: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  created_at: string;
}

export async function getQuestions(params?: {
  category_id?: number;
  difficulty?: string;
  question_type?: string;
  search?: string;
  page?: number;
  page_size?: number;
}): Promise<Question[]> {
  const response = await api.get("/questions", { params });
  return response.data;
}

export async function getQuestion(id: number): Promise<Question> {
  const response = await api.get(`/questions/${id}`);
  return response.data;
}

export async function createQuestion(data: Partial<Question>): Promise<Question> {
  const response = await api.post("/questions", data);
  return response.data;
}

export async function updateQuestion(id: number, data: Partial<Question>): Promise<Question> {
  const response = await api.put(`/questions/${id}`, data);
  return response.data;
}

export async function deleteQuestion(id: number): Promise<void> {
  await api.delete(`/questions/${id}`);
}

export async function getCategories(): Promise<Category[]> {
  const response = await api.get("/questions/categories");
  return response.data;
}

export async function createCategory(data: { name: string; description?: string }): Promise<Category> {
  const response = await api.post("/questions/categories", data);
  return response.data;
}
