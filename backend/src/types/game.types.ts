export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED';

export type ForensicPhase = 'DETECCION' | 'ANALISIS' | 'EVIDENCIAS' | 'INCIDENTE_CRITICO';

export type SpecialEventType =
  | 'ALERTA_CRITICA'
  | 'NUEVA_EVIDENCIA'
  | 'ACTIVIDAD_SOSPECHOSA'
  | 'INTEGRIDAD_COMPROMETIDA'
  | 'TIEMPO_CRITICO';

export interface EvidenceArtifact {
  code: string;
  title: string;
  source: string;
  summary: string;
  technicalDetails: string[];
  unlockedAtQuestion?: number;
}

export interface StoredOption {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
  consequence: string;
}

export interface StoredQuestion {
  id: string;
  orderIndex: number;
  scenarioCode: string;
  scenarioTitle: string;
  scenarioDescription: string;
  evidenceData: {
    artifact?: string;
    logSnippet?: string[];
  } | null;
  phase: ForensicPhase;
  statement: string;
  altContextIfWrong: string | null;
  explanation: string;
  difficulty: number;
  isCritical: boolean;
  specialEvent: SpecialEventType | null;
  unlocksEvidenceCode: string | null;
  unlocksEvidenceData: EvidenceArtifact | null;
  options: StoredOption[];
}

export interface StoredAnswer {
  id: string;
  sessionId: string;
  questionId: string;
  orderIndex: number;
  selectedOptionId: string | null;
  isCorrect: boolean;
  timedOut: boolean;
  responseTime: number;
  pointsAwarded: number;
  createdAt: string;
}

export interface StoredSession {
  id: string;
  playerId: string;
  alias: string;
  status: SessionStatus;
  score: number;
  correctAnswers: number;
  incorrectAnswers: number;
  currentStreak: number;
  maxStreak: number;
  criticalDecisionsCorrect: number;
  totalResponseTimeMs: number;
  currentQuestionIndex: number;
  currentQuestionStartedAt: string | null;
  unlockedEvidences: EvidenceArtifact[];
  savedToRanking: boolean;
  startedAt: string;
  completedAt: string | null;
}

export interface PublicOption {
  id: string;
  label: string;
  text: string;
}

export interface PublicQuestion {
  id: string;
  orderIndex: number;
  totalQuestions: number;
  phase: ForensicPhase;
  phaseLabel: string;
  scenarioTitle: string;
  scenarioDescription: string;
  evidenceData: Record<string, unknown> | null;
  statement: string;
  chainedContext: string | null;
  difficulty: number;
  isCritical: boolean;
  specialEvent: SpecialEventType | null;
  options: PublicOption[];
  remainingSeconds: number;
  startedAt: string;
}

export interface SessionStateResponse {
  sessionId: string;
  alias: string;
  status: SessionStatus;
  score: number;
  correctAnswers: number;
  incorrectAnswers: number;
  currentStreak: number;
  maxStreak: number;
  criticalDecisionsCorrect: number;
  totalResponseTimeMs: number;
  currentQuestionIndex: number;
  totalQuestions: number;
  savedToRanking: boolean;
  unlockedEvidences: EvidenceArtifact[];
  currentQuestion: PublicQuestion | null;
  startedAt: string;
  completedAt: string | null;
}

export interface AnswerSubmissionResult {
  isCorrect: boolean;
  timedOut: boolean;
  selectedOptionId: string | null;
  correctOptionId: string;
  correctOptionLabel: string;
  consequence: string;
  explanation: string;
  pointsAwarded: number;
  speedBonus: number;
  streakBonus: number;
  newScore: number;
  currentStreak: number;
  maxStreak: number;
  specialEvent: SpecialEventType | null;
  unlockedEvidence: EvidenceArtifact | null;
  isSessionCompleted: boolean;
}

export interface RankingEntry {
  position: number;
  sessionId: string;
  alias: string;
  score: number;
  accuracyPercent: number;
  correctAnswers: number;
  totalQuestions: number;
  maxStreak: number;
  totalResponseTimeMs: number;
  completedAt: string;
}
