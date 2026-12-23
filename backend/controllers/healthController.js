import { sendSuccess } from '../utils/response.js';
import { getHealthStatus } from '../services/healthService.js';

// Controllers stay thin: delegate to services, shape the response.
export const getHealth = (req, res) => {
  const health = getHealthStatus();
  const statusCode = health.status === 'ok' ? 200 : 503;
  return sendSuccess(res, health, 'Service health', statusCode);
};
