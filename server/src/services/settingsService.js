import mongoose from '../config/mongoose.js';
import { Setting } from '../models/Setting.js';
import { AppError } from '../utils/AppError.js';
import { readLogo } from '../utils/logoFile.js';
import { diff, recordAudit } from './auditService.js';

const KEY = { key: 'app' };

/** The stored settings, or the defaults while nothing has been saved. */
export const getSettings = async () => (await Setting.findOne(KEY)) ?? new Setting(KEY);

export const toView = ({ company, report, general, security, logoUpdatedAt }) => ({ company, report, general, security, logoUpdatedAt });

/** What the sign-in page and every signed-in user may know. */
export const toPublicView = ({ company, general, security, logoUpdatedAt }) => ({
  companyName: company.name,
  applicationName: general.applicationName,
  supportContact: general.supportContact,
  pageSize: general.pageSize,
  language: general.language,
  registrationOpen: security.registrationOpen,
  logoVersion: logoUpdatedAt ? logoUpdatedAt.getTime() : null,
});

async function save(values, changes, actor) {
  let settings;
  await mongoose.connection.transaction(async (session) => {
    settings = await Setting.findOneAndUpdate(KEY, { $set: values }, { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true, session });
    if (changes.length > 0) await recordAudit({ action: 'settings.updated', actor, changes }, session);
  });
  return settings;
}

/** @param {'company' | 'report' | 'general' | 'security'} section */
export async function updateSection(section, values, actor) {
  const current = (await getSettings())[section].toObject();
  const changes = diff(current, values).map((change) => ({ ...change, field: `${section}.${change.field}` }));
  return save({ [section]: values }, changes, actor);
}

export const saveLogo = (base64, actor) => save({ logo: readLogo(base64), logoUpdatedAt: new Date() }, [{ field: 'company.logo', from: '', to: 'neu' }], actor);
export const removeLogo = (actor) => save({ logo: null, logoUpdatedAt: null }, [{ field: 'company.logo', from: '', to: 'entfernt' }], actor);

/** The uploaded logo, or null. */
export const findLogo = async () => (await Setting.findOne(KEY).select('+logo'))?.logo ?? null;

export async function getLogo() {
  const logo = await findLogo();
  if (!logo) throw new AppError(404, 'Es ist kein Logo hinterlegt');
  return logo;
}
