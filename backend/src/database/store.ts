import crypto from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import {
  StoredAnswer,
  StoredQuestion,
  StoredSession,
} from '../types/game.types';

export interface DataStore {
  readonly mode: 'firestore' | 'local-memory';
  checkHealth(): Promise<boolean>;
  getQuestionCount(): Promise<number>;
  getQuestionByOrderIndex(orderIndex: number): Promise<StoredQuestion | null>;
  getQuestionById(questionId: string): Promise<StoredQuestion | null>;
  upsertQuestions(questions: StoredQuestion[]): Promise<void>;
  createSession(alias: string): Promise<StoredSession>;
  getSessionById(sessionId: string): Promise<StoredSession | null>;
  getAnswersBySession(sessionId: string): Promise<StoredAnswer[]>;
  recordAnswerTransaction(params: {
    sessionId: string;
    questionId: string;
    execute: (session: StoredSession, existingAnswer: StoredAnswer | null) => {
      answer: StoredAnswer;
      updatedSession: StoredSession;
    };
  }): Promise<{ answer: StoredAnswer; updatedSession: StoredSession }>;
  markSessionSavedToRanking(sessionId: string): Promise<void>;
  getTopRankingSessions(limit: number): Promise<StoredSession[]>;
  getStats(): Promise<{
    totalPlayers: number;
    totalSessions: number;
    completedSessions: number;
    savedRankingCount: number;
  }>;
  clearRanking(): Promise<number>;
}

function createFirestoreClient(): Firestore | null {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    if (getApps().length === 0) {
      initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || 'operacion-forense-demo' });
    }
    return getFirestore();
  }

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawServiceAccount) {
    const parsed = JSON.parse(rawServiceAccount) as {
      project_id: string;
      client_email: string;
      private_key: string;
    };
    if (getApps().length === 0) {
      initializeApp({
        credential: cert({
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: parsed.private_key.replace(/\\n/g, '\n'),
        }),
      });
    }
    return getFirestore();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    if (getApps().length === 0) {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replace(/\\n/g, '\n'),
        }),
      });
    }
    return getFirestore();
  }

  return null;
}

class FirestoreDataStore implements DataStore {
  public readonly mode = 'firestore' as const;
  private readonly db: Firestore;

  constructor(db: Firestore) {
    this.db = db;
  }

  async checkHealth(): Promise<boolean> {
    await this.db.collection('questions').limit(1).get();
    return true;
  }

  async getQuestionCount(): Promise<number> {
    const snap = await this.db.collection('questions').count().get();
    return snap.data().count;
  }

  async getQuestionByOrderIndex(orderIndex: number): Promise<StoredQuestion | null> {
    const snap = await this.db
      .collection('questions')
      .where('orderIndex', '==', orderIndex)
      .limit(1)
      .get();
    if (snap.empty) return null;
    return snap.docs[0].data() as StoredQuestion;
  }

  async getQuestionById(questionId: string): Promise<StoredQuestion | null> {
    const doc = await this.db.collection('questions').doc(questionId).get();
    if (!doc.exists) return null;
    return doc.data() as StoredQuestion;
  }

  async upsertQuestions(questions: StoredQuestion[]): Promise<void> {
    const batch = this.db.batch();
    for (const q of questions) {
      const ref = this.db.collection('questions').doc(q.id);
      batch.set(ref, q);
    }
    await batch.commit();
  }

  async createSession(alias: string): Promise<StoredSession> {
    const now = new Date().toISOString();
    const playerId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();

    await this.db.collection('players').doc(playerId).set({
      id: playerId,
      alias: alias.trim(),
      createdAt: now,
    });

    const session: StoredSession = {
      id: sessionId,
      playerId,
      alias: alias.trim(),
      status: 'IN_PROGRESS',
      score: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      currentStreak: 0,
      maxStreak: 0,
      criticalDecisionsCorrect: 0,
      totalResponseTimeMs: 0,
      currentQuestionIndex: 1,
      currentQuestionStartedAt: now,
      unlockedEvidences: [],
      savedToRanking: false,
      startedAt: now,
      completedAt: null,
    };

    await this.db.collection('gameSessions').doc(sessionId).set(session);
    return session;
  }

  async getSessionById(sessionId: string): Promise<StoredSession | null> {
    const doc = await this.db.collection('gameSessions').doc(sessionId).get();
    if (!doc.exists) return null;
    return doc.data() as StoredSession;
  }

  async getAnswersBySession(sessionId: string): Promise<StoredAnswer[]> {
    const snap = await this.db
      .collection('gameSessions')
      .doc(sessionId)
      .collection('answers')
      .get();
    return snap.docs.map((d) => d.data() as StoredAnswer);
  }

  async recordAnswerTransaction(params: {
    sessionId: string;
    questionId: string;
    execute: (session: StoredSession, existingAnswer: StoredAnswer | null) => {
      answer: StoredAnswer;
      updatedSession: StoredSession;
    };
  }): Promise<{ answer: StoredAnswer; updatedSession: StoredSession }> {
    const sessionRef = this.db.collection('gameSessions').doc(params.sessionId);
    const answerRef = sessionRef.collection('answers').doc(params.questionId);

    return this.db.runTransaction(async (tx) => {
      const [sessionSnap, answerSnap] = await Promise.all([
        tx.get(sessionRef),
        tx.get(answerRef),
      ]);

      if (!sessionSnap.exists) {
        throw new Error('SESSION_NOT_FOUND');
      }

      const session = sessionSnap.data() as StoredSession;
      const existingAnswer = answerSnap.exists ? (answerSnap.data() as StoredAnswer) : null;

      const { answer, updatedSession } = params.execute(session, existingAnswer);
      tx.set(answerRef, answer);
      tx.set(sessionRef, updatedSession);
      return { answer, updatedSession };
    });
  }

  async markSessionSavedToRanking(sessionId: string): Promise<void> {
    await this.db.collection('gameSessions').doc(sessionId).update({
      savedToRanking: true,
    });
  }

  async getTopRankingSessions(limit: number): Promise<StoredSession[]> {
    const snap = await this.db
      .collection('gameSessions')
      .where('status', '==', 'COMPLETED')
      .where('savedToRanking', '==', true)
      .get();

    const list = snap.docs.map((d) => d.data() as StoredSession);
    list.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.totalResponseTimeMs !== b.totalResponseTimeMs) {
        return a.totalResponseTimeMs - b.totalResponseTimeMs;
      }
      return (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt);
    });

    return list.slice(0, limit);
  }

  async getStats() {
    const [playersSnap, sessionsSnap] = await Promise.all([
      this.db.collection('players').count().get(),
      this.db.collection('gameSessions').get(),
    ]);

    const sessions = sessionsSnap.docs.map((d) => d.data() as StoredSession);
    return {
      totalPlayers: playersSnap.data().count,
      totalSessions: sessions.length,
      completedSessions: sessions.filter((s) => s.status === 'COMPLETED').length,
      savedRankingCount: sessions.filter((s) => s.status === 'COMPLETED' && s.savedToRanking).length,
    };
  }

  async clearRanking(): Promise<number> {
    const snap = await this.db
      .collection('gameSessions')
      .where('savedToRanking', '==', true)
      .get();

    const batch = this.db.batch();
    for (const doc of snap.docs) {
      batch.update(doc.ref, { savedToRanking: false });
    }
    await batch.commit();
    return snap.size;
  }
}

class LocalMemoryDataStore implements DataStore {
  public readonly mode = 'local-memory' as const;
  private questions = new Map<string, StoredQuestion>();
  private players = new Map<string, { id: string; alias: string; createdAt: string }>();
  private sessions = new Map<string, StoredSession>();
  private answers = new Map<string, StoredAnswer[]>();

  async checkHealth(): Promise<boolean> {
    return true;
  }

  async getQuestionCount(): Promise<number> {
    return this.questions.size;
  }

  async getQuestionByOrderIndex(orderIndex: number): Promise<StoredQuestion | null> {
    for (const q of this.questions.values()) {
      if (q.orderIndex === orderIndex) return q;
    }
    return null;
  }

  async getQuestionById(questionId: string): Promise<StoredQuestion | null> {
    return this.questions.get(questionId) ?? null;
  }

  async upsertQuestions(questions: StoredQuestion[]): Promise<void> {
    for (const q of questions) {
      this.questions.set(q.id, q);
    }
  }

  async createSession(alias: string): Promise<StoredSession> {
    const now = new Date().toISOString();
    const playerId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();

    this.players.set(playerId, { id: playerId, alias: alias.trim(), createdAt: now });
    const session: StoredSession = {
      id: sessionId,
      playerId,
      alias: alias.trim(),
      status: 'IN_PROGRESS',
      score: 0,
      correctAnswers: 0,
      incorrectAnswers: 0,
      currentStreak: 0,
      maxStreak: 0,
      criticalDecisionsCorrect: 0,
      totalResponseTimeMs: 0,
      currentQuestionIndex: 1,
      currentQuestionStartedAt: now,
      unlockedEvidences: [],
      savedToRanking: false,
      startedAt: now,
      completedAt: null,
    };

    this.sessions.set(sessionId, session);
    this.answers.set(sessionId, []);
    return session;
  }

  async getSessionById(sessionId: string): Promise<StoredSession | null> {
    return this.sessions.get(sessionId) ?? null;
  }

  async getAnswersBySession(sessionId: string): Promise<StoredAnswer[]> {
    return this.answers.get(sessionId) ?? [];
  }

  async recordAnswerTransaction(params: {
    sessionId: string;
    questionId: string;
    execute: (session: StoredSession, existingAnswer: StoredAnswer | null) => {
      answer: StoredAnswer;
      updatedSession: StoredSession;
    };
  }): Promise<{ answer: StoredAnswer; updatedSession: StoredSession }> {
    const session = this.sessions.get(params.sessionId);
    if (!session) {
      throw new Error('SESSION_NOT_FOUND');
    }
    const list = this.answers.get(params.sessionId) ?? [];
    const existing = list.find((a) => a.questionId === params.questionId) ?? null;

    const { answer, updatedSession } = params.execute(session, existing);
    list.push(answer);
    this.answers.set(params.sessionId, list);
    this.sessions.set(params.sessionId, updatedSession);
    return { answer, updatedSession };
  }

  async markSessionSavedToRanking(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.savedToRanking = true;
    }
  }

  async getTopRankingSessions(limit: number): Promise<StoredSession[]> {
    return Array.from(this.sessions.values())
      .filter((s) => s.status === 'COMPLETED' && s.savedToRanking)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.totalResponseTimeMs !== b.totalResponseTimeMs) {
          return a.totalResponseTimeMs - b.totalResponseTimeMs;
        }
        return (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt);
      })
      .slice(0, limit);
  }

  async getStats() {
    const list = Array.from(this.sessions.values());
    return {
      totalPlayers: this.players.size,
      totalSessions: list.length,
      completedSessions: list.filter((s) => s.status === 'COMPLETED').length,
      savedRankingCount: list.filter((s) => s.status === 'COMPLETED' && s.savedToRanking).length,
    };
  }

  async clearRanking(): Promise<number> {
    let count = 0;
    for (const s of this.sessions.values()) {
      if (s.savedToRanking) {
        s.savedToRanking = false;
        count++;
      }
    }
    return count;
  }
}

let cachedStore: DataStore | null = null;

export function getDataStore(): DataStore {
  if (cachedStore) return cachedStore;

  const firestoreDb = createFirestoreClient();
  if (firestoreDb) {
    console.log('[DB] Conectado a Firebase Cloud Firestore.');
    cachedStore = new FirestoreDataStore(firestoreDb);
    return cachedStore;
  }

  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_LOCAL_MEMORY_FALLBACK !== 'true') {
    throw new Error(
      'Faltan credenciales de Firebase en producción (FIREBASE_SERVICE_ACCOUNT_JSON o FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY).',
    );
  }

  console.warn(
    '[DB] Modo desarrollo sin credenciales Firebase: usando almacén local en memoria. Configura .env para conectar a Cloud Firestore.',
  );
  cachedStore = new LocalMemoryDataStore();
  return cachedStore;
}
