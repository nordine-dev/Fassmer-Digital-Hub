// Entirely fictional people, boats and manufacturers. example.com is reserved for examples.
export const DEMO_ADMIN = { name: 'Demo Admin', email: 'admin@example.com' };
export const DEMO_INSPECTOR = { name: 'Demo Inspector', email: 'inspector@example.com' };

const boat = (name, identificationNumber, type, manufacturer, yearOfManufacture, status) => ({
  name, identificationNumber, type, manufacturer, yearOfManufacture, status,
});

export const DEMO_BOATS = [
  boat('Nordlicht 1', 'DEMO-LB-001', 'Enclosed lifeboat', 'Example Marine Works', 2019, 'In service'),
  boat('Nordlicht 2', 'DEMO-LB-002', 'Enclosed lifeboat', 'Example Marine Works', 2019, 'Under maintenance'),
  boat('Seeadler', 'DEMO-FF-001', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2021, 'In service'),
  boat('Wellenreiter', 'DEMO-FR-001', 'Fast rescue boat', 'Imaginary Craft Ltd.', 2022, 'In service'),
  boat('Sturmvogel', 'DEMO-RB-001', 'Rescue boat', 'Imaginary Craft Ltd.', 2016, 'Out of service'),
  boat('Hafenstern', 'DEMO-TD-001', 'Tender', 'Fictional Boatyard Co.', 2018, 'In service'),
  boat('Kleine Brise', 'DEMO-OL-001', 'Open lifeboat', 'Example Marine Works', 1998, 'Retired'),
  boat('Polarwind', 'DEMO-FF-002', 'Free-fall lifeboat', 'Fictional Boatyard Co.', 2023, 'Under maintenance'),
];
