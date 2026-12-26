// Early feedback in the browser. The server repeats every check.
const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

const checkEmail = (email) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Geben Sie eine gültige E-Mail-Adresse ein');

export const validateLogin = ({ email, password }) =>
  compact({ email: checkEmail(email), password: password ? '' : 'Geben Sie Ihr Passwort ein' });

export const validateForgotPassword = ({ email }) => compact({ email: checkEmail(email) });

const checkName = (name) => (name.trim().length < 2 ? 'Geben Sie einen Namen ein' : '');

function checkNewPassword(password) {
  if (password.length < 12) return 'Verwenden Sie mindestens 12 Zeichen';
  return new TextEncoder().encode(password).length > 72 ? 'Verwenden Sie höchstens 72 Zeichen (Umlaute und Sonderzeichen können doppelt zählen)' : '';
}

export const validatePasswordChange = ({ currentPassword, newPassword, confirmPassword }) =>
  compact({
    currentPassword: currentPassword ? '' : 'Geben Sie Ihr aktuelles Passwort ein',
    newPassword: checkNewPassword(newPassword),
    confirmPassword: newPassword === confirmPassword ? '' : 'Die Passwörter stimmen nicht überein',
  });

export const validatePasswordReset = ({ newPassword, confirmPassword }) =>
  compact({
    newPassword: checkNewPassword(newPassword),
    confirmPassword: newPassword === confirmPassword ? '' : 'Die Passwörter stimmen nicht überein',
  });

export const validateProfile = ({ name }) => compact({ name: checkName(name) });
export const validateUser = ({ name, email }) => compact({ name: checkName(name), email: checkEmail(email) });
export const validateRole = ({ role }) => compact({ role: role ? '' : 'Wählen Sie eine Rolle' });
export const validateNewUser = (values) => ({ ...validateUser(values), ...validateRole(values) });

export const validateCompany = ({ email, website }) =>
  compact({
    email: email.trim() ? checkEmail(email) : '',
    website: !website.trim() || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(website.trim()) ? '' : 'Geben Sie eine Adresse ein, die mit https:// beginnt',
  });
export const validateReport = ({ title }) => compact({ title: title.trim() ? '' : 'Geben Sie einen Titel ein' });
export const validateGeneral = ({ applicationName }) => compact({ applicationName: applicationName.trim() ? '' : 'Geben Sie einen Namen ein' });
export const validateSecurity = ({ sessionHours }) =>
  compact({ sessionHours: !sessionHours.trim() || (/^\d+$/.test(sessionHours.trim()) && Number(sessionHours) >= 1 && Number(sessionHours) <= 24) ? '' : 'Geben Sie ganze Stunden von 1 bis 24 ein' });

export function validateRegistration({ name, email, password, confirmPassword }) {
  return compact({
    name: checkName(name),
    email: checkEmail(email),
    password: checkNewPassword(password),
    confirmPassword: password === confirmPassword ? '' : 'Die Passwörter stimmen nicht überein',
  });
}

export function validateBoat(boat) {
  const latestYear = new Date().getFullYear() + 1;
  const year = Number(boat.yearOfManufacture);
  return compact({
    name: boat.name.trim() ? '' : 'Geben Sie einen Namen ein',
    identificationNumber: /^[A-Z0-9][A-Z0-9-]{2,29}$/i.test(boat.identificationNumber.trim()) ? '' : 'Verwenden Sie 3 bis 30 Buchstaben, Ziffern oder Bindestriche',
    type: boat.type ? '' : 'Wählen Sie einen Bootstyp',
    manufacturer: boat.manufacturer.trim() ? '' : 'Geben Sie einen Hersteller ein',
    yearOfManufacture: Number.isInteger(year) && year >= 1950 && year <= latestYear ? '' : `Geben Sie ein Baujahr von 1950 bis ${latestYear} ein`,
    status: boat.status ? '' : 'Wählen Sie einen Status',
  });
}
