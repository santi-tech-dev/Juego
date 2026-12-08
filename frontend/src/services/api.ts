import { AnswerFeedback, RankingEntry, SessionState } from '../types/game';

const API_BASE = '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = 'Error de comunicación con el servidor.';
    try {
      const body = (await res.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function createSession(alias: string): Promise<SessionState> {
  const res = await fetch(`${API_BASE}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alias }),
  });
  return handleResponse<SessionState>(res);
}

export async function getSession(sessionId: string): Promise<SessionState> {
  const res = await fetch(`${API_BASE}/games/${encodeURIComponent(sessionId)}`);
  return handleResponse<SessionState>(res);
}

export async function submitAnswer(
  sessionId: string,
  questionId: string,
  selectedOptionId: string | null,
  timedOut = false,
): Promise<AnswerFeedback> {
  const res = await fetch(`${API_BASE}/games/${encodeURIComponent(sessionId)}/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, selectedOptionId, timedOut }),
  });
  return handleResponse<AnswerFeedback>(res);
}

export async function saveToRanking(sessionId: string): Promise<{ savedToRanking: boolean }> {
  const res = await fetch(`${API_BASE}/games/${encodeURIComponent(sessionId)}/save-ranking`, {
    method: 'POST',
  });
  return handleResponse<{ savedToRanking: boolean }>(res);
}

export async function getRanking(limit = 50): Promise<RankingEntry[]> {
  const res = await fetch(`${API_BASE}/ranking?limit=${limit}`);
  const data = await handleResponse<{ entries: RankingEntry[] }>(res);
  return data.entries;
}
