import mongoose from '../config/mongoose.js';
import * as models from '../models/index.js';
import { hashPassword } from '../services/authService.js';
import { newPassword } from '../validators/authValidators.js';
import { DEMO_ADMIN, DEMO_BOATS, DEMO_INSPECTOR } from './demoData.js';

export function checkPasswords(passwords) {
  for (const [variable, value] of Object.entries(passwords)) {
    const result = newPassword.safeParse(value);
    if (!result.success) throw new Error(`${variable}: ${result.error.issues[0].message}`);
  }
  if (new Set(Object.values(passwords)).size !== Object.keys(passwords).length) {
    throw new Error('Die Beispielkonten müssen unterschiedliche Passwörter haben');
  }
}

/** Adds demo data to an empty database. Never deletes or changes existing records. */
export async function seedDatabase({ SEED_ADMIN_PASSWORD, SEED_INSPECTOR_PASSWORD }) {
  checkPasswords({ SEED_ADMIN_PASSWORD, SEED_INSPECTOR_PASSWORD });

  for (const model of Object.values(models)) {
    if (await model.exists({})) {
      throw new Error(`Die Datenbank enthält bereits Daten (${model.collection.name}). Es wurde nichts geändert.`);
    }
  }

  const [adminHash, inspectorHash] = await Promise.all([hashPassword(SEED_ADMIN_PASSWORD), hashPassword(SEED_INSPECTOR_PASSWORD)]);

  // A transaction, so a failure cannot leave half of the demo data behind.
  await mongoose.connection.transaction(async (session) => {
    const [admin] = await models.User.create(
      [
        { ...DEMO_ADMIN, passwordHash: adminHash, role: 'admin' },
        { ...DEMO_INSPECTOR, passwordHash: inspectorHash, role: 'inspector' },
      ],
      { session, ordered: true },
    );
    await models.Boat.insertMany(DEMO_BOATS.map((boat) => ({ ...boat, createdBy: admin._id })), { session });
  });
  return { users: 2, boats: DEMO_BOATS.length };
}
