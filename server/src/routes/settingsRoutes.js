import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as settings from '../services/settingsService.js';
import { SECTION_SCHEMAS, logoSchema } from '../validators/settingsValidators.js';

export function createSettingsRouter(env) {
  const router = Router();
  // Needed before signing in: name, logo and whether registration is open.
  router.get('/public', async (_req, res) => res.json({ settings: settings.toPublicView(await settings.getSettings()) }));
  router.get('/logo', async (_req, res) => {
    const { data, contentType } = await settings.getLogo();
    res.set({ 'Content-Type': contentType, 'Cache-Control': 'public, max-age=86400', 'Cross-Origin-Resource-Policy': 'cross-origin' }).send(data);
  });

  router.use(requireAuth(env), requireRole('admin'));
  router.get('/', async (_req, res) => res.json({ settings: settings.toView(await settings.getSettings()) }));
  router.put('/logo', validate(logoSchema), async (req, res) => res.json({ settings: settings.toView(await settings.saveLogo(req.valid.body.data, req.user)) }));
  router.delete('/logo', async (req, res) => res.json({ settings: settings.toView(await settings.removeLogo(req.user)) }));
  for (const [section, schema] of Object.entries(SECTION_SCHEMAS)) {
    router.put(`/${section}`, validate(schema), async (req, res) => res.json({ settings: settings.toView(await settings.updateSection(section, req.valid.body, req.user)) }));
  }
  return router;
}
