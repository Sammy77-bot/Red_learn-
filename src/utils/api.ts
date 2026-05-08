const API_BASE = 'http://localhost:3001/api';

async function request<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export interface GenerateCardsBody { topic: string; count?: number }
export interface GenerateCardsResponse {
  cards: Array<{
    title: string;
    bullets: string[];
    tags: string[];
    sourceHint: string;
    coverPrompt: string;
  }>;
}
export async function generateCards(body: GenerateCardsBody) {
  return request<GenerateCardsResponse>('/generate-cards', body);
}

export interface ExplainBody { topic: string; concept: string; question?: string }
export interface ExplainResponse { explanation: string }
export async function explainConcept(body: ExplainBody) {
  return request<ExplainResponse>('/explain', body);
}

export interface QuizBody { topic: string; concept: string }
export interface QuizResponse {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}
export async function getQuiz(body: QuizBody) {
  return request<QuizResponse>('/quiz', body);
}

export interface PdfQuizBody { topic: string; pdfText: string; concept?: string; questionCount?: number }
export interface PdfQuizResponse {
  quizzes: Array<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }>;
}
export async function quizFromPdf(body: PdfQuizBody) {
  return request<PdfQuizResponse>('/quiz-from-pdf', body);
}

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json() as Promise<{ ok: boolean }>;
}
