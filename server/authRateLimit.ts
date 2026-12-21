import rateLimit from 'express-rate-limit';

export const merchantAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { authenticated: false, message: 'Too many authentication attempts. Please wait 15 minutes.' },
});
