import { slugify } from '../lib/slug.js';

/**
 * The Products menu's "Power Conversion Solutions" column (home page brief, Content 17–19, from
 * Maxwell_SKU_Sheet.xlsx). Each collection gathers catalogue groups by their title, whatever family they
 * sit in, so a product the admin adds to one of these groups appears on its page automatically.
 * Each opens /products/category/<slug> (see ProductCategory).
 */
export const powerConversion = [
  {
    slug: 'ac-dc-charging-modules',
    title: 'AC-DC Charging Modules',
    detail: '20–60 kW · up to 2000 V',
    blurb: 'EV DC charging power modules from 20 to 60 kW and up to 2000 V, including low-voltage, high-current and liquid-cooled models',
    groups: ['DC Charging Power Module', 'Low Voltage & High Current Module', 'Liquid Cooling AC-DC Module'],
  },
  {
    slug: 'dc-dc-charging-modules',
    title: 'DC-DC Charging Modules',
    detail: '40–60 kW · up to 1500 V',
    blurb: 'DC-DC charging power modules from 40 to 60 kW and up to 1500 V, including liquid-cooled models',
    groups: ['DC-DC Charging Power Module', 'Liquid Cooling DC-DC Module'],
  },
  {
    slug: 'bidirectional-power-modules',
    title: 'Bidirectional Power Modules',
    detail: '20–100 kW · DC-DC and AC-DC',
    blurb: 'Bidirectional DC-DC power modules from 20 to 100 kW, and a 22 kW bidirectional AC-DC module, for energy storage',
    groups: ['Bidirectional DC-DC Module', 'Bidirectional AC-DC Module'],
  },
];

export const powerConversionBySlug = (slug) => powerConversion.find((c) => c.slug === slug);

/** The collection as a family-shaped object ({ title, blurb, groups }) built from the live catalogue. */
export function collectionFamily(collection, categories) {
  const wanted = collection.groups.map(slugify);
  const groups = categories.flatMap((c) => c.groups).filter((g) => wanted.includes(slugify(g.title)));
  // Keep the order listed above
  groups.sort((a, b) => wanted.indexOf(slugify(a.title)) - wanted.indexOf(slugify(b.title)));
  return { slug: collection.slug, title: collection.title, blurb: collection.blurb, groups };
}
