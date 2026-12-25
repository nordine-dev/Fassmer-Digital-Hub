// Entirely fictional people, boats and manufacturers. example.com is reserved for examples.
export const DEMO_ADMIN = { name: 'Administrator', email: 'admin@example.com' };
export const DEMO_INSPECTOR = { name: 'Prüfer', email: 'inspector@example.com' };

const boat = (name, identificationNumber, type, manufacturer, yearOfManufacture, status) => ({
  name, identificationNumber, type, manufacturer, yearOfManufacture, status,
});

export const DEMO_BOATS = [
  boat('Nordlicht 1', 'FA-LB-001', 'Enclosed lifeboat', 'Example Marine Works', 2019, 'In service'),
  boat('Nordlicht 2', 'FA-LB-002', 'Enclosed lifeboat', 'Example Marine Works', 2019, 'Under maintenance'),
  boat('Seeadler', 'FA-FF-001', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2021, 'In service'),
  boat('Wellenreiter', 'FA-FR-001', 'Fast rescue boat', 'Imaginary Craft Ltd.', 2022, 'In service'),
  boat('Sturmvogel', 'FA-RB-001', 'Rescue boat', 'Imaginary Craft Ltd.', 2016, 'Out of service'),
  boat('Hafenstern', 'FA-TD-001', 'Tender', 'Fictional Boatyard Co.', 2018, 'In service'),
  boat('Kleine Brise', 'FA-OL-001', 'Open lifeboat', 'Example Marine Works', 1998, 'Retired'),
  boat('Polarwind', 'FA-FF-002', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2023, 'Under maintenance'),
];
