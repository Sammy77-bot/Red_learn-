import 'dotenv/config';

const API_KEY = process.env.DEEPSEEK_API_KEY ?? '';
const BASE_URL = 'https://api.deepseek.com';
const MODEL = 'deepseek-chat';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{ message: { role: string; content: string }; finish_reason: string; index: number }>;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

export async function chatCompletion(messages: ChatMessage[], temperature = 0.7): Promise<string> {
  if (!API_KEY) {
    throw new Error('DEEPSEEK_API_KEY is not set');
  }

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({ model: MODEL, messages, temperature }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} ${errorText}`);
  }

  const data: ChatCompletionResponse = await response.json();
  const choice = data.choices[0];
  if (!choice) throw new Error('No completion choice returned');
  return choice.message.content;
}

export async function generateStructuredJSON<T>(systemPrompt: string, userPrompt: string, temperature = 0.5): Promise<T> {
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  const raw = await chatCompletion(messages, temperature);

  const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1]!.trim() : raw.trim();

  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    throw new Error(`Failed to parse JSON: ${jsonStr.slice(0, 200)}`);
  }
}
