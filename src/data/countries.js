// Curated country list with primary/official languages.
// Not exhaustive — covers the most commonly searched countries.

export const COUNTRIES = [
  { code: 'us', name: 'United States', languages: ['en'] },
  { code: 'ca', name: 'Canada', languages: ['en', 'fr'] },
  { code: 'mx', name: 'Mexico', languages: ['es'] },
  { code: 'gb', name: 'United Kingdom', languages: ['en'] },
  { code: 'ie', name: 'Ireland', languages: ['en', 'ga'] },
  { code: 'au', name: 'Australia', languages: ['en'] },
  { code: 'nz', name: 'New Zealand', languages: ['en'] },
  { code: 'de', name: 'Germany', languages: ['de'] },
  { code: 'fr', name: 'France', languages: ['fr'] },
  { code: 'es', name: 'Spain', languages: ['es'] },
  { code: 'it', name: 'Italy', languages: ['it'] },
  { code: 'pt', name: 'Portugal', languages: ['pt'] },
  { code: 'nl', name: 'Netherlands', languages: ['nl'] },
  { code: 'be', name: 'Belgium', languages: ['nl', 'fr', 'de'] },
  { code: 'lu', name: 'Luxembourg', languages: ['fr', 'de'] },
  { code: 'ch', name: 'Switzerland', languages: ['de', 'fr', 'it'] },
  { code: 'at', name: 'Austria', languages: ['de'] },
  { code: 'pl', name: 'Poland', languages: ['pl'] },
  { code: 'cz', name: 'Czechia', languages: ['cs'] },
  { code: 'sk', name: 'Slovakia', languages: ['sk'] },
  { code: 'hu', name: 'Hungary', languages: ['hu'] },
  { code: 'ro', name: 'Romania', languages: ['ro'] },
  { code: 'bg', name: 'Bulgaria', languages: ['bg'] },
  { code: 'hr', name: 'Croatia', languages: ['hr'] },
  { code: 'rs', name: 'Serbia', languages: ['sr'] },
  { code: 'gr', name: 'Greece', languages: ['el'] },
  { code: 'tr', name: 'Turkey', languages: ['tr'] },
  { code: 'se', name: 'Sweden', languages: ['sv'] },
  { code: 'no', name: 'Norway', languages: ['no'] },
  { code: 'dk', name: 'Denmark', languages: ['da'] },
  { code: 'fi', name: 'Finland', languages: ['fi', 'sv'] },
  { code: 'is', name: 'Iceland', languages: ['is'] },
  { code: 'ru', name: 'Russia', languages: ['ru'] },
  { code: 'ua', name: 'Ukraine', languages: ['uk'] },
  { code: 'br', name: 'Brazil', languages: ['pt'] },
  { code: 'ar', name: 'Argentina', languages: ['es'] },
  { code: 'cl', name: 'Chile', languages: ['es'] },
  { code: 'co', name: 'Colombia', languages: ['es'] },
  { code: 'pe', name: 'Peru', languages: ['es'] },
  { code: 've', name: 'Venezuela', languages: ['es'] },
  { code: 'uy', name: 'Uruguay', languages: ['es'] },
  { code: 'cr', name: 'Costa Rica', languages: ['es'] },
  { code: 'pa', name: 'Panama', languages: ['es'] },
  { code: 'cn', name: 'China', languages: ['zh'] },
  { code: 'jp', name: 'Japan', languages: ['ja'] },
  { code: 'kr', name: 'South Korea', languages: ['ko'] },
  { code: 'tw', name: 'Taiwan', languages: ['zh'] },
  { code: 'hk', name: 'Hong Kong', languages: ['zh', 'en'] },
  { code: 'in', name: 'India', languages: ['hi', 'en'] },
  { code: 'pk', name: 'Pakistan', languages: ['ur', 'en'] },
  { code: 'bd', name: 'Bangladesh', languages: ['bn'] },
  { code: 'lk', name: 'Sri Lanka', languages: ['si', 'ta', 'en'] },
  { code: 'np', name: 'Nepal', languages: ['ne'] },
  { code: 'id', name: 'Indonesia', languages: ['id'] },
  { code: 'ph', name: 'Philippines', languages: ['en', 'tl'] },
  { code: 'th', name: 'Thailand', languages: ['th'] },
  { code: 'vn', name: 'Vietnam', languages: ['vi'] },
  { code: 'sg', name: 'Singapore', languages: ['en', 'zh', 'ms', 'ta'] },
  { code: 'my', name: 'Malaysia', languages: ['ms', 'en'] },
  { code: 'eg', name: 'Egypt', languages: ['ar'] },
  { code: 'ma', name: 'Morocco', languages: ['ar', 'fr'] },
  { code: 'tn', name: 'Tunisia', languages: ['ar', 'fr'] },
  { code: 'dz', name: 'Algeria', languages: ['ar', 'fr'] },
  { code: 'sa', name: 'Saudi Arabia', languages: ['ar'] },
  { code: 'ae', name: 'United Arab Emirates', languages: ['ar', 'en'] },
  { code: 'qa', name: 'Qatar', languages: ['ar'] },
  { code: 'kw', name: 'Kuwait', languages: ['ar'] },
  { code: 'jo', name: 'Jordan', languages: ['ar'] },
  { code: 'lb', name: 'Lebanon', languages: ['ar'] },
  { code: 'il', name: 'Israel', languages: ['he', 'ar'] },
  { code: 'ir', name: 'Iran', languages: ['fa'] },
  { code: 'za', name: 'South Africa', languages: ['en', 'af', 'zu'] },
  { code: 'ng', name: 'Nigeria', languages: ['en'] },
  { code: 'ke', name: 'Kenya', languages: ['en', 'sw'] },
  { code: 'tz', name: 'Tanzania', languages: ['sw', 'en'] },
  { code: 'gh', name: 'Ghana', languages: ['en'] },
  { code: 'et', name: 'Ethiopia', languages: ['am'] },
]

const LANGUAGE_NAMES = {
  af: 'Afrikaans', am: 'Amharic', ar: 'Arabic', bg: 'Bulgarian', bn: 'Bengali',
  cs: 'Czech', da: 'Danish', de: 'German', el: 'Greek', en: 'English',
  es: 'Spanish', fa: 'Persian', fi: 'Finnish', fr: 'French', ga: 'Irish',
  he: 'Hebrew', hi: 'Hindi', hr: 'Croatian', hu: 'Hungarian', id: 'Indonesian',
  is: 'Icelandic', it: 'Italian', ja: 'Japanese', ko: 'Korean', ms: 'Malay',
  ne: 'Nepali', nl: 'Dutch', no: 'Norwegian', pl: 'Polish', pt: 'Portuguese',
  ro: 'Romanian', ru: 'Russian', si: 'Sinhala', sk: 'Slovak', sr: 'Serbian',
  sv: 'Swedish', sw: 'Swahili', ta: 'Tamil', th: 'Thai', tl: 'Tagalog',
  tr: 'Turkish', uk: 'Ukrainian', ur: 'Urdu', vi: 'Vietnamese', zh: 'Chinese',
  zu: 'Zulu',
}

export const LANGUAGES = Object.entries(LANGUAGE_NAMES)
  .map(([code, name]) => ({ code, name }))
  .filter(l => COUNTRIES.some(c => c.languages.includes(l.code)))
  .sort((a, b) => a.name.localeCompare(b.name))

export function countryByCode(code) {
  return COUNTRIES.find(c => c.code === code) || null
}

export function countriesByLanguage(langCode) {
  return COUNTRIES.filter(c => c.languages.includes(langCode))
}
