import { ArrowLeft, Medal, RefreshCw, Trophy } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { getRanking } from '../services/api';
import { RankingEntry } from '../types/game';

interface RankingPageProps {
  currentSessionId?: string;
  onBack: () => void;
}

export const RankingPage: React.FC<RankingPageProps> = ({ currentSessionId, onBack }) => {
  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadRanking = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRanking(50);
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el ranking global.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRanking();
  }, [loadRanking]);

  return (
    <main className="center-stage">
      <section className="ranking-card">
        <div className="ranking-header">
          <div>
            <div className="panel-eyebrow">
              <Trophy size={15} className="icon-amber" />
              <span>CLASIFICACIÓN COMPARTIDA · FIREBASE FIRESTORE</span>
            </div>
            <h2 className="panel-title">Ranking Global de Investigadores</h2>
          </div>

          <div className="ranking-header-actions">
            <button type="button" className="btn-secondary" onClick={loadRanking} disabled={loading}>
              <RefreshCw size={15} />
              <span>Actualizar</span>
            </button>
            <button type="button" className="btn-primary" onClick={onBack}>
              <ArrowLeft size={15} />
              <span>Volver</span>
            </button>
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        {loading ? (
          <div className="ranking-empty">Consultando base de datos del laboratorio...</div>
        ) : entries.length === 0 ? (
          <div className="ranking-empty">
            Aún no hay investigaciones registradas en el ranking. ¡Sé el primero en completar la operación!
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ranking-table">
              <thead>
                <tr>
                  <th>Pos.</th>
                  <th>Investigador</th>
                  <th>Puntuación</th>
                  <th>Aciertos</th>
                  <th>Tiempo</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const isMine = entry.sessionId === currentSessionId;
                  const formattedDate = new Date(entry.completedAt).toLocaleString('es-EC', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  });

                  return (
                    <tr key={entry.sessionId} className={isMine ? 'row-highlight' : ''}>
                      <td className="mono">
                        {entry.position <= 3 ? (
                          <span className={`medal pos-${entry.position}`}>
                            <Medal size={14} /> #{entry.position}
                          </span>
                        ) : (
                          `#${entry.position}`
                        )}
                      </td>
                      <td>
                        <strong>{entry.alias}</strong>
                        {isMine && <span className="you-pill">TÚ</span>}
                      </td>
                      <td className="mono score-cell">{entry.score} pts</td>
                      <td className="mono">{entry.accuracyPercent}%</td>
                      <td className="mono">{(entry.totalResponseTimeMs / 1000).toFixed(1)}s</td>
                      <td className="mono date-cell">{formattedDate}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
