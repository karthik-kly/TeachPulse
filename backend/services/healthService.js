import mongoose from 'mongoose';

const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealthStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    status: readyState === 1 ? 'ok' : 'degraded',
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      state: STATE_LABELS[readyState] ?? 'unknown',
    },
    timestamp: new Date().toISOString(),
  };
}
