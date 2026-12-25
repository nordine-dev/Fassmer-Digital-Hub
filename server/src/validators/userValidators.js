import { z } from 'zod';
import { AUDIT_ACTIONS, USER_ROLES } from '../models/constants.js';
import { email, profileSchema } from './authValidators.js';

const objectId = z.string('Ungültige Benutzer-ID').regex(/^[a-f\d]{24}$/i, 'Ungültige Benutzer-ID');
const role = z.enum(USER_ROLES, 'Wählen Sie eine Rolle');
const paging = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const userIdSchema = z.object({ id: objectId });
// Role and status have routes of their own, so an edit can never change them by accident.
export const userSchema = profileSchema.extend({ email });
export const newUserSchema = userSchema.extend({ role });
export const roleSchema = z.object({ role });
export const statusSchema = z.object({ active: z.boolean('Wählen Sie einen Status') });
export const userListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  active: z.enum(['true', 'false']).optional(),
  ...paging,
});
export const auditListSchema = z.object({ target: objectId.optional(), action: z.enum(AUDIT_ACTIONS).optional(), ...paging });
