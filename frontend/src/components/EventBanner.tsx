import { AlertTriangle, FileSearch, ShieldAlert, Siren, Timer } from 'lucide-react';
import React from 'react';
import { SpecialEventType } from '../types/game';

interface EventBannerProps {
  event: SpecialEventType | null;
}

const EVENT_CONFIG: Record<
  SpecialEventType,
  { label: string; className: string; Icon: React.ComponentType<{ size?: number }> }
> = {
  ALERTA_CRITICA: {
    label: 'ALERTA CRÍTICA',
    className: 'event-red',
    Icon: Siren,
  },
  NUEVA_EVIDENCIA: {
    label: 'NUEVA EVIDENCIA',
    className: 'event-green',
    Icon: FileSearch,
  },
  ACTIVIDAD_SOSPECHOSA: {
    label: 'ACTIVIDAD SOSPECHOSA',
    className: 'event-amber',
    Icon: AlertTriangle,
  },
  INTEGRIDAD_COMPROMETIDA: {
    label: 'INTEGRIDAD COMPROMETIDA',
    className: 'event-red',
    Icon: ShieldAlert,
  },
  TIEMPO_CRITICO: {
    label: 'TIEMPO CRÍTICO',
    className: 'event-red',
    Icon: Timer,
  },
};

export const EventBanner: React.FC<EventBannerProps> = ({ event }) => {
  if (!event) return null;
  const cfg = EVENT_CONFIG[event];
  const Icon = cfg.Icon;

  return (
    <div className={`event-pill ${cfg.className}`}>
      <Icon size={15} />
      <span>{cfg.label}</span>
    </div>
  );
};
