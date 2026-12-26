// The Fassmer logo and most photos belong to Fassmer. Do not reuse them outside this project.
// The glob keeps the build working when the files are missing.
const files = import.meta.glob('../assets/brand/*', { eager: true, query: '?url', import: 'default' });

export const logoUrl = files['../assets/brand/logo.svg'];
export const heroUrl = files['../assets/brand/hero.webp'];

// One example photo per boat type. The credit is shown with the photo.
const BOAT_PHOTOS = {
  'Enclosed lifeboat': ['boat-enclosed-lifeboat.webp', 'Fassmer'],
  'Free-fall lifeboat': ['boat-free-fall-lifeboat.jpg', 'Pjotr Mahhonin, Wikimedia Commons, CC BY-SA 4.0'],
  'Open lifeboat': ['boat-open-lifeboat.jpg', 'U.S. Navy, Joshua Fulton, gemeinfrei'],
  'Rescue boat': ['boat-rescue-boat.webp', 'Fassmer'],
  'Fast rescue boat': ['boat-fast-rescue-boat.webp', 'Fassmer'],
  Tender: ['boat-tender.webp', 'Fassmer'],
};

/** Photo address and credit for a boat type, or undefined when the file is missing. */
export function boatPhoto(type) {
  const [file, credit] = BOAT_PHOTOS[type] ?? [];
  const url = files[`../assets/brand/${file}`];
  return url && { url, credit };
}
