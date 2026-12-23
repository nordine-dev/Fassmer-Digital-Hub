// Early feedback in the browser. The server repeats every check.
const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

const checkEmail = (email) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? '' : 'Geben Sie eine gültige E-Mail-Adresse ein');

export const validateLogin = ({ email, password }) =>
  compact({ email: checkEmail(email), password: password ? '' : 'Geben Sie Ihr Passwort ein' });

export function validateRegistration({ name, email, password, confirmPassword }) {
  const bytes = new TextEncoder().encode(password).length;
  return compact({
    name: name.trim().length < 2 ? 'Geben Sie Ihren Namen ein' : '',
    email: checkEmail(email),
    password: password.length < 12 ? 'Verwenden Sie mindestens 12 Zeichen' : bytes > 72 ? 'Verwenden Sie höchstens 72 Zeichen (Umlaute und Sonderzeichen können doppelt zählen)' : '',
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
