import mongoose from '../config/mongoose.js';
import { AppError } from '../utils/AppError.js';
import { redact } from '../config/database.js';

export function notFound(req, _res, next) {
  next(new AppError(404, `Adresse nicht gefunden: ${req.method} ${req.path}`));
}

/** Maps known errors to clear responses; anything else becomes a generic 500. */
function normalise(error) {
  if (error instanceof AppError) return error;
  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map((e) => ({ field: e.path, message: e.message }));
    return new AppError(400, 'Bitte prüfen Sie Ihre Eingaben', details);
  }
  if (error instanceof mongoose.Error.VersionError) {
    return new AppError(409, 'Dieser Datensatz wurde zwischenzeitlich geändert. Laden Sie die Seite neu und versuchen Sie es erneut.');
  }
  if (error instanceof mongoose.Error.CastError) return new AppError(400, `Ungültiger Wert: ${error.path}`);
  if (error.code === 11000) {
    const fields = Object.keys(error.keyPattern ?? {});
    const message = 'Dieser Wert wird bereits verwendet';
    return new AppError(409, message, fields.map((field) => ({ field, message })));
  }
  if (error.type === 'entity.parse.failed') return new AppError(400, 'Die Anfrage enthält kein gültiges JSON');
  if (error.type === 'entity.too.large') return new AppError(413, 'Die Anfrage ist zu groß');
  // Express marks errors caused by the request itself, such as an unreadable address or encoding, with a 4xx status.
  if (error.status >= 400 && error.status < 500) return new AppError(error.status, 'Die Anfrage ist ungültig');
  return null;
}

// Express identifies error handlers by their four parameters.
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  const known = normalise(error);
  if (!known) console.error(redact(error.stack ?? error));
  return res.status(known?.status ?? 500).json({
    error: {
      message: known?.message ?? 'Auf dem Server ist ein Fehler aufgetreten',
      ...(known?.details && { details: known.details }),
    },
  });
}
