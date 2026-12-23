import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

// German texts for rules without a message of their own.
z.config(z.locales.de());

/**
 * Validates one part of the request and stores the cleaned result in req.valid.
 * Controllers read only req.valid, so unknown fields never reach the database.
 * @param {'body' | 'query' | 'params'} source
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new AppError(400, 'Bitte prüfen Sie Ihre Eingaben', details));
  }
  req.valid = { ...req.valid, [source]: result.data };
  return next();
};
