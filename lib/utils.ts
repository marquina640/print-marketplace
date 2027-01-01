import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | null | undefined, currency = 'CHF'): string {
  if (amount == null) return '—'
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export const CURRENCIES = [
  { code: 'CHF', label: 'CHF - Swiss Franc' },
  { code: 'EUR', label: 'EUR - Euro' },
  { code: 'USD', label: 'USD - US Dollar' },
  { code: 'GBP', label: 'GBP - British Pound' },
  { code: 'CAD', label: 'CAD - Canadian Dollar' },
  { code: 'AUD', label: 'AUD - Australian Dollar' },
  { code: 'SEK', label: 'SEK - Swedish Krona' },
  { code: 'NOK', label: 'NOK - Norwegian Krone' },
  { code: 'DKK', label: 'DKK - Danish Krone' },
  { code: 'JPY', label: 'JPY - Japanese Yen' },
  { code: 'MXN', label: 'MXN - Mexican Peso' },
] as const

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-GB', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(dateStr))
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(dateStr)
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ── Location defaults (Zurich focus) ─────────────────────
export const DEFAULT_LOCATION = 'Zurich, Switzerland'
export const DEFAULT_CITY = 'Zurich'
export const DEFAULT_LAT = 47.3769
export const DEFAULT_LNG = 8.5417

// ── Materials & Colors ────────────────────────────────────

export type MaterialEntry = { label: string; minLevel: 0 | 1 | 2 }

// Tiered material list: minLevel = minimum certification level required
export const MATERIALS_BY_LEVEL: MaterialEntry[] = [
  // ── Level 0 — PLA ─────────────────────────────────────────
  { label: 'PLA',              minLevel: 0 },
  { label: 'PLA Matte',        minLevel: 0 },
  { label: 'PLA Silk+',        minLevel: 0 },
  { label: 'PLA Translucent',  minLevel: 0 },
  { label: 'PLA Sparkle',      minLevel: 0 },
  { label: 'PLA Metal',        minLevel: 0 },
  { label: 'PLA Wood',         minLevel: 0 },
  { label: 'PLA Marble',       minLevel: 0 },
  { label: 'PLA Galaxy',       minLevel: 0 },
  { label: 'PLA Glow',         minLevel: 0 },
  { label: 'PLA Gradient',     minLevel: 0 },
  { label: 'PLA Tough+',       minLevel: 0 },
  { label: 'PLA Aero',         minLevel: 0 },
  // ── Level 0 — PETG ────────────────────────────────────────
  { label: 'PETG',             minLevel: 0 },
  { label: 'PETG Matte',       minLevel: 0 },
  { label: 'PETG Translucent', minLevel: 0 },
  { label: 'PETG HF',          minLevel: 0 },
  // ── Level 1 — TPU ─────────────────────────────────────────
  { label: 'TPU 95A',          minLevel: 1 },
  { label: 'TPU 95A HF',       minLevel: 1 },
  { label: 'TPU 85A',          minLevel: 1 },
  { label: 'TPU 90A',          minLevel: 1 },
  { label: 'TPU for AMS',      minLevel: 1 },
  // ── Level 1 — ABS / ASA ───────────────────────────────────
  { label: 'ABS',              minLevel: 1 },
  { label: 'ASA',              minLevel: 1 },
  { label: 'ASA Aero',         minLevel: 1 },
  // ── Level 1 — Resin ───────────────────────────────────────
  { label: 'Resin (Standard)', minLevel: 1 },
  { label: 'Resin (ABS-Like)', minLevel: 1 },
  // ── Level 2 — Engineering composites ──────────────────────
  { label: 'PLA-CF',           minLevel: 2 },
  { label: 'PETG-CF',          minLevel: 2 },
  { label: 'ABS-GF',           minLevel: 2 },
  { label: 'ASA-CF',           minLevel: 2 },
  { label: 'PA6 (Nylon)',      minLevel: 2 },
  { label: 'PA6-CF',           minLevel: 2 },
  { label: 'PA6-GF',           minLevel: 2 },
  { label: 'PAHT-CF',          minLevel: 2 },
  { label: 'PPA-CF',           minLevel: 2 },
  { label: 'PET-CF',           minLevel: 2 },
  { label: 'PC (Polycarbonate)', minLevel: 2 },
  { label: 'PC FR',            minLevel: 2 },
  { label: 'PPS-CF',           minLevel: 2 },
  { label: 'PVA',              minLevel: 2 },
  // ── Catch-all ─────────────────────────────────────────────
  { label: 'Other',            minLevel: 0 },
]

// Decorative jobs: only Level-0 materials + the "suggest" option
export const MATERIALS_DECORATIVE = [
  'Suggest the best one',
  ...MATERIALS_BY_LEVEL.filter((m) => m.minLevel === 0).map((m) => m.label),
]

// All materials flat (for client job forms — no certification gate)
export const MATERIALS = [
  'Suggest the best one',
  ...MATERIALS_BY_LEVEL.map((m) => m.label),
]

export const COLORS = [
  'Multicolour',
  'Black', 'White', 'Gray', 'Red', 'Blue', 'Green',
  'Yellow', 'Orange', 'Purple', 'Pink', 'Brown',
  'Transparent', 'Natural/Beige', 'Silver/Metallic', 'Gold', 'Other',
]

// ── Printer brands → models ───────────────────────────────
export const PRINTER_BRANDS: Record<string, string[]> = {
  'Bambu Lab':    ['H3C', 'H2D', 'H2S', 'X2D', 'X1 Carbon', 'X1 Carbon Combo', 'X1E', 'P3C', 'P2S', 'P1S', 'P1P', 'A2L', 'A1', 'A1 Combo', 'A1 Mini', 'A1 Mini Combo'],
  'Prusa':        ['MK4S', 'MK4', 'MK3S+', 'MK3S', 'MK3.5', 'CORE One', 'XL', 'XL 5-Tool', 'MINI+', 'SL1S Speed', 'SL1'],
  'Creality':     [
    'Ender 3', 'Ender 3 Pro', 'Ender 3 V2', 'Ender 3 S1', 'Ender 3 S1 Pro', 'Ender 3 S1 Plus', 'Ender 3 V3', 'Ender 3 V3 KE', 'Ender 3 Max Neo',
    'Ender 5', 'Ender 5 Pro', 'Ender 5 Plus', 'Ender 5 S1',
    'CR-10', 'CR-10 V2', 'CR-10 V3', 'CR-10 Smart Pro', 'CR-M4',
    'K1', 'K1 Max', 'K1C', 'K2', 'K2 Plus',
    'Halot One', 'Halot Mage', 'Halot Mage Pro',
  ],
  'Voron':        ['0.1', '0.2', '1.8', '2.4', 'Switchwire', 'Trident'],
  'Elegoo':       [
    'Neptune 4', 'Neptune 4 Max', 'Neptune 4 Pro', 'Neptune 4 Plus',
    'Mars 4', 'Mars 4 Max', 'Mars 4 Ultra', 'Mars 5 Ultra',
    'Saturn 4', 'Saturn 4 Ultra', 'Saturn 3 Ultra',
    'Centauri Carbon 2',
  ],
  'Anycubic':     [
    'Kobra 2', 'Kobra 2 Neo', 'Kobra 2 Max', 'Kobra 2 Pro', 'Kobra 3', 'Kobra 3 Max', 'Kobra S1', 'Kobra S1 Max', 'Kobra X',
    'Photon Mono 4', 'Photon Mono M5S', 'Photon Mono M5s Pro', 'Photon Mono M7 Pro', 'Photon M3 Max', 'Photon D2',
  ],
  'Qidi Tech':    ['X-Max 3', 'X-Plus 3', 'X-Smart 3', 'Q1 Pro', 'X-CF Pro', 'iFast'],
  'Sovol':        ['SV06', 'SV06 Plus', 'SV07', 'SV07 Plus', 'SV08'],
  'AnkerMake':    ['M5', 'M5C', 'M7'],
  'Snapmaker':    ['2.0 A150', '2.0 A250', '2.0 A350', 'Artisan', 'J1s', 'U1'],
  'Ultimaker':    ['S3', 'S5', 'S7 Pro Bundle', 'Factor 4', 'Method X (rebranded)'],
  'Formlabs':     ['Form 3', 'Form 3+', 'Form 3BL', 'Form 4', 'Form 4L', 'Form 3B', 'Studio 1'],
  'Raise3D':      ['N2', 'N2 Plus', 'N4', 'N4 Plus', 'E2', 'E2CF', 'Pro3', 'Pro3 Plus'],
  'MakerBot':     ['Sketch', 'Sketch Large', 'Method', 'Method X', 'Method XCF', 'Replicator+'],
  'Stratasys':    ['F170', 'F270', 'F370', 'F380cf', 'Fortus 380mc', 'Fortus 450mc', 'J55', 'J826'],
  'BCN3D':        ['Epsilon W27', 'Epsilon W50', 'Sigma D25'],
  'Zortrax':      ['M200 Plus', 'M300 Plus', 'Inkspire 2'],
  'Sindoh':       ['3DWOX 1', '3DWOX 2X', '3DWOX 7X'],
  'FlashForge':   [
    'Adventurer 3', 'Adventurer 3 Pro', 'Adventurer 4', 'Adventurer 4 Pro',
    'Adventurer 5M', 'Adventurer 5M Pro', 'Adventurer AD5X',
    'Creator 3 Pro', 'Creator 4', 'Creator 4S', 'Creator 5 Pro',
    'Guider 3', 'Guider 3 Plus', 'Guider 3 Ultra',
    'Finder', 'Dreamer NX',
  ],
  'Artillery':    ['Sidewinder X1', 'Sidewinder X2', 'Sidewinder X4 Plus', 'Genius Pro', 'Hornet'],
  'Phrozen':      ['Sonic Mini 8K S', 'Sonic Mega 8K S', 'Sonic Mighty 8K', 'Transform'],
  'Peopoly':      ['Phenom', 'Phenom L', 'Phenom Noir', 'Moai 2'],
  'Markforged':   ['Mark Two', 'Onyx One', 'Onyx Pro', 'X3', 'X5', 'X7'],
  'Desktop Metal':['Studio System', 'Studio System+', 'Shop System'],
  'Other / DIY':  ['Custom Build', 'RepRap', 'Other'],
  // ── Laser cutters ──
  'xTool':        ['S1', 'P2', 'M2', 'F1 Ultra', 'F1', 'M1 Ultra', 'M1', 'D1 Pro 20W', 'D1 Pro 10W', 'D1 Pro 5W', 'D1'],
  'Sculpfun':     ['S30 Ultra 33W', 'S30 Ultra 20W', 'S30 Pro Max', 'S30 Pro', 'S30', 'S10 Pro', 'S10', 'S9'],
  'Atomstack':    ['X70 Pro', 'X50 Pro', 'A30 Pro', 'A20 Pro', 'S20 Pro', 'X20 Pro', 'A10 Pro'],
  'Ortur':        ['Laser Master 3 LE', 'Laser Master 3', 'Laser Master 2 Pro S2', 'Laser Master 2 Pro'],
  'Glowforge':    ['Pro', 'Plus', 'Basic', 'Aura'],
  'Thunder Laser':['Nova 35', 'Nova 51', 'Odin 22', 'Bolt'],
  'Trotec':       ['Speedy 100', 'Speedy 300', 'Speedy 400', 'Speedy 360'],
  'Creality Laser':['Falcon A1 10W', 'Falcon 2 Pro 22W', 'Falcon 2 Pro', 'Falcon 2', 'Falcon'],
  'ComMarker':    ['B6 Mopa', 'B4 20W', 'B4', 'Omni 1'],
  'Boss Laser':   ['LS-3655', 'LS-2440', 'LS-1630', 'HP Series'],
  'K40 / Generic':['K40 CO2', 'Blue Box CO2', 'Other CO2'],
}

export const ALL_PRINTER_BRAND_NAMES = Object.keys(PRINTER_BRANDS)

export type MachineCategory = 'fdm' | 'resin' | 'laser'

export const CATEGORY_BRANDS: Record<MachineCategory, string[]> = {
  fdm:   ['Bambu Lab', 'Prusa', 'Creality', 'Voron', 'Elegoo', 'Anycubic', 'Qidi Tech', 'Sovol', 'AnkerMake', 'Snapmaker', 'Ultimaker', 'Raise3D', 'MakerBot', 'Stratasys', 'BCN3D', 'Zortrax', 'Sindoh', 'FlashForge', 'Artillery', 'Markforged', 'Desktop Metal', 'Other / DIY'],
  resin: ['Formlabs', 'Phrozen', 'Peopoly', 'Elegoo', 'Anycubic', 'Prusa', 'Creality', 'Zortrax'],
  laser: ['xTool', 'Sculpfun', 'Atomstack', 'Ortur', 'Glowforge', 'Thunder Laser', 'Trotec', 'Creality Laser', 'ComMarker', 'Boss Laser', 'K40 / Generic', 'Snapmaker'],
}

export const BRAND_MODELS_FOR_CATEGORY: Record<string, Partial<Record<MachineCategory, string[]>>> = {
  'Elegoo':    { fdm: ['Neptune 4', 'Neptune 4 Max', 'Neptune 4 Pro', 'Neptune 4 Plus'], resin: ['Mars 4', 'Mars 4 Max', 'Mars 4 Ultra', 'Mars 5 Ultra', 'Saturn 4', 'Saturn 4 Ultra', 'Saturn 3 Ultra'] },
  'Anycubic':  { fdm: ['Kobra 2', 'Kobra 2 Neo', 'Kobra 2 Max', 'Kobra 2 Pro', 'Kobra 3', 'Kobra 3 Max', 'Kobra S1', 'Kobra S1 Max', 'Kobra X'], resin: ['Photon Mono 4', 'Photon Mono M5S', 'Photon Mono M5s Pro', 'Photon Mono M7 Pro', 'Photon M3 Max', 'Photon D2'] },
  'Creality':  { fdm: ['Ender 3', 'Ender 3 Pro', 'Ender 3 V2', 'Ender 3 S1', 'Ender 3 S1 Pro', 'Ender 3 S1 Plus', 'Ender 3 V3', 'Ender 3 V3 KE', 'Ender 3 Max Neo', 'Ender 5', 'Ender 5 Pro', 'Ender 5 Plus', 'Ender 5 S1', 'CR-10', 'CR-10 V2', 'CR-10 V3', 'CR-10 Smart Pro', 'CR-M4', 'K1', 'K1 Max', 'K1C', 'K2', 'K2 Plus'], resin: ['Halot One', 'Halot Mage', 'Halot Mage Pro'] },
  'Prusa':     { fdm: ['MK4S', 'MK4', 'MK3S+', 'MK3S', 'MK3.5', 'CORE One', 'XL', 'XL 5-Tool', 'MINI+'], resin: ['SL1S Speed', 'SL1'] },
  'Zortrax':   { fdm: ['M200 Plus', 'M300 Plus'], resin: ['Inkspire 2'] },
  'Snapmaker': { fdm: ['2.0 A150', '2.0 A250', '2.0 A350', 'Artisan', 'J1s', 'U1'], laser: ['2.0 A150', '2.0 A250', '2.0 A350', 'Artisan'] },
}

export const SWISS_CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'zurich':             { lat: 47.3769, lng: 8.5417 },
  'zürich':             { lat: 47.3769, lng: 8.5417 },
  'bern':               { lat: 46.9481, lng: 7.4474 },
  'basel':              { lat: 47.5596, lng: 7.5886 },
  'geneva':             { lat: 46.2044, lng: 6.1432 },
  'genève':             { lat: 46.2044, lng: 6.1432 },
  'lausanne':           { lat: 46.5197, lng: 6.6323 },
  'winterthur':         { lat: 47.4988, lng: 8.7242 },
  'lucerne':            { lat: 47.0502, lng: 8.3093 },
  'luzern':             { lat: 47.0502, lng: 8.3093 },
  'st. gallen':         { lat: 47.4245, lng: 9.3767 },
  'st gallen':          { lat: 47.4245, lng: 9.3767 },
  'lugano':             { lat: 46.0037, lng: 8.9511 },
  'biel':               { lat: 47.1368, lng: 7.2467 },
  'thun':               { lat: 46.7583, lng: 7.6278 },
  'schaffhausen':       { lat: 47.6965, lng: 8.6339 },
  'fribourg':           { lat: 46.8066, lng: 7.1620 },
  'freiburg':           { lat: 46.8066, lng: 7.1620 },
  'chur':               { lat: 46.8499, lng: 9.5329 },
  'neuchâtel':          { lat: 46.9899, lng: 6.9293 },
  'neuchatel':          { lat: 46.9899, lng: 6.9293 },
  'zug':                { lat: 47.1660, lng: 8.5158 },
  'sion':               { lat: 46.2274, lng: 7.3605 },
  'uster':              { lat: 47.3516, lng: 8.7197 },
  'la chaux-de-fonds':  { lat: 47.0971, lng: 6.8264 },
  'yverdon':            { lat: 46.7785, lng: 6.6412 },
  'kriens':             { lat: 47.0355, lng: 8.2809 },
  'emmen':              { lat: 47.0738, lng: 8.2985 },
  'horgen':             { lat: 47.2598, lng: 8.5980 },
  'thalwil':            { lat: 47.2930, lng: 8.5637 },
  'arbon':              { lat: 47.5141, lng: 9.4337 },
  'aarau':              { lat: 47.3925, lng: 8.0514 },
  'frenkendorf':        { lat: 47.5085, lng: 7.7115 },
  'solothurn':          { lat: 47.2088, lng: 7.5323 },
  'brugg':              { lat: 47.4832, lng: 8.2063 },
}

export function cityToCoords(city: string | null | undefined): { lat: number; lng: number } | null {
  if (!city) return null
  return SWISS_CITY_COORDS[city.toLowerCase().trim()] ?? null
}

/** Geocode an address string using OpenStreetMap Nominatim (no API key needed) */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'PrintMarketHub/1.0 (contact@printmarkethub.com)' },
    })
    const data = (await res.json()) as Array<{ lat: string; lon: string }>
    if (data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
    return null
  } catch {
    return null
  }
}

// ── Certification system ──────────────────────────────────
export const CERTIFICATION_LEVELS = [
  {
    level: 0,
    name: 'Community Maker',
    shortName: 'Community',
    description: 'Hobby-level printing. Can quote Decorative and Functional jobs. PLA and PETG variants.',
    color: 'warm' as const,
    icon: '◎',
  },
  {
    level: 1,
    name: 'Verified Maker',
    shortName: 'Verified',
    description: 'Passed PrintMarketHub quality inspection. Can quote Decorative and Functional jobs. Unlocks TPU, ABS, ASA, and Resin.',
    color: 'ink' as const,
    icon: '✓',
  },
  {
    level: 2,
    name: 'Engineering Maker',
    shortName: 'Engineering',
    description: 'Calibrated machines, tolerance validation. Can quote all job types including Engineering and Production. Unlocks CF/GF composites, PA, PC, and specialty materials.',
    color: 'gold' as const,
    icon: '◆',
  },
  {
    level: 3,
    name: 'Production Maker',
    shortName: 'Production',
    description: 'Verified print farm. High-volume batch production, fulfillment workflows, and enterprise-grade repeatability.',
    color: 'violet' as const,
    icon: '★',
  },
] as const

export function getCertificationLevel(level: number) {
  return CERTIFICATION_LEVELS[Math.min(Math.max(level ?? 0, 0), 3)]
}

// ── Job classification ────────────────────────────────────
export const JOB_TYPES = [
  {
    value: 'decorative',
    label: 'Decorative',
    description: 'Visual models, figurines, display pieces. Precision not critical.',
    hint: 'Toys · Art · Props · Display',
    minCertLevel: 0,
    color: 'warm' as const,
    icon: '◻',
  },
  {
    value: 'functional',
    label: 'Functional',
    description: 'Parts that need to work - enclosures, mounts, brackets. Moderate precision.',
    hint: 'Housings · Brackets · Clips · Mounts',
    minCertLevel: 0,
    color: 'ink' as const,
    icon: '⬡',
  },
  {
    value: 'engineering',
    label: 'Engineering',
    description: 'Tolerance-critical components. Prototypes, mechanisms, assemblies. ±0.2 mm or better required.',
    hint: 'Robotics · Fixtures · Tooling · Mechanisms',
    minCertLevel: 2,
    color: 'gold' as const,
    icon: '◈',
  },
  {
    value: 'production',
    label: 'Production',
    description: 'Batch manufacturing, repeat orders, fulfillment workflows.',
    hint: 'Small batch · Repeat orders · Fulfillment',
    minCertLevel: 2,
    color: 'violet' as const,
    icon: '◉',
  },
] as const

export type JobType = typeof JOB_TYPES[number]['value']

export function getJobType(value: string) {
  return JOB_TYPES.find((t) => t.value === value) ?? JOB_TYPES[0]
}

// ── Manufacturing processes ───────────────────────────────
export const MANUFACTURING_PROCESSES = [
  {
    value: 'fdm',
    label: 'FDM Printing',
    description: 'Fused filament - PLA, PETG, ABS, etc.',
    tooltip: 'The most common and affordable 3D printing method. A plastic filament is melted and layered to build your part. Great for most figurines, functional parts, prototypes, and everyday objects. If you are not sure, pick this one.',
    available: true,
    recommended: true,
  },
  {
    value: 'resin',
    label: 'Resin (SLA/MSLA)',
    description: 'High detail, smooth finish',
    tooltip: 'Uses UV light to harden liquid resin layer by layer. Produces very smooth surfaces and fine details, ideal for miniatures, jewelry, and display models. Parts can be brittle and are not great for functional use.',
    available: true,
    recommended: false,
  },
  {
    value: 'sls',
    label: 'SLS (Powder)',
    description: 'Nylon sintering - strong, no supports - coming soon',
    tooltip: 'Sinters nylon powder with a laser. Produces very strong, complex parts with no support marks. More expensive than FDM but excellent for engineering parts and complex geometries. Coming soon.',
    available: false,
    recommended: false,
  },
  {
    value: 'cnc',
    label: 'CNC Machining',
    description: 'Subtractive machining - coming soon',
    tooltip: 'Cuts material away from a solid block using rotating tools. Produces very precise metal or plastic parts. Coming soon.',
    available: false,
    recommended: false,
  },
  {
    value: 'laser',
    label: 'Laser Cutting',
    description: 'Flat sheet cutting and engraving - coming soon',
    tooltip: 'Cuts or engraves flat sheets of wood, acrylic, metal, or fabric with a laser. Best for 2D shapes, enclosures, signs, and decorative pieces. Coming soon.',
    available: false,
    recommended: false,
  },
  {
    value: 'sheet_metal',
    label: 'Sheet Metal',
    description: 'Bending, punching, forming - coming soon',
    tooltip: 'Forms thin metal sheets into brackets, enclosures, and structural parts. Coming soon.',
    available: false,
    recommended: false,
  },
  {
    value: 'other',
    label: 'Other',
    description: 'Other process',
    tooltip: 'Not sure or using a different process? Select this and describe what you need in your request.',
    available: true,
    recommended: false,
  },
] as const

export type ManufacturingProcess = typeof MANUFACTURING_PROCESSES[number]['value']

// ── Benchmark test parts ──────────────────────────────────
export const BENCHMARK_REQUIREMENTS: Record<number, {
  title: string
  parts: { name: string; purpose: string; criteria: string[] }[]
  extras: string[]
  resinTrack?: {
    parts: { name: string; purpose: string; criteria: string[] }[]
    extras: string[]
  }
}> = {
  1: {
    title: 'Verified Quality - Level 1',
    parts: [
      {
        name: 'All-In-One Calibration Test',
        purpose: 'Tests overhangs, bridging, stringing, retraction, thin walls, and surface quality in one print',
        criteria: [
          'Arch overhang clean with no drooping',
          'Bridge spanning without major sag or stringing',
          'Thin towers standing without excessive wobble',
          'Concentric circles well-defined and separated',
          'No excessive stringing between features',
          'Clean top surfaces with no holes or blobs',
          'Thin walls visible and not fused together',
        ],
      },
    ],
    extras: [
      'Download the model at makerworld.com/en/models/1469968-all-in-one-calibration-test',
      'Print in PLA or your primary material using your normal everyday settings',
      'Do not tune settings specifically for this test. We want to see your typical results.',
      'Photograph the finished print from multiple angles in good lighting',
      'Include a close-up of the arch, bridge, and thin towers',
    ],
    resinTrack: {
      parts: [
        {
          name: 'Siraya Tech Test Model V5',
          purpose: 'Tests resin exposure calibration, XY resolution, printability under stress, and shrinkage in one print',
          criteria: [
            'Pins 0.2 mm and above visible and fully formed',
            'Negative text openings (especially 0.2 mm) clear and not filled in',
            'Triangle feature edges sharp — rounded edges indicate overexposure',
            'Cube printed clean with no failed supports or delamination',
            '10 mm shrinkage bar within 0.1 mm of spec when measured after curing',
            'No warping, layer separation, or surface blobs on any section',
          ],
        },
      ],
      extras: [
        'Download the model at siraya.tech/pages/siraya-tech-test-model',
        'Print using your calibrated exposure settings for your primary resin — do not tune specifically for this test',
        'Clean and post-cure the print fully before photographing',
        'Submit photos: full model top-down, close-up of the pins area, close-up of the cube and supports',
        'Include your resin brand and name, layer height, normal exposure time, and bottom exposure time in your notes',
      ],
    },
  },
  2: {
    title: 'Engineering Certified - Level 2',
    parts: [
      {
        name: 'All-In-One Calibration Test (engineering material)',
        purpose: 'Baseline print quality in PETG, ABS, ASA, Nylon, or similar engineering-grade filament',
        criteria: [
          'All Level 1 criteria met',
          'Printed in an engineering-grade material (PETG, ABS, ASA, Nylon, etc.)',
          'No warping, delamination, or layer splitting',
        ],
      },
      {
        name: 'Tolerance Test / Gap-Slicing',
        purpose: 'Dimensional accuracy and fine gap resolution across multiple clearances',
        criteria: [
          '0.3 mm and 0.4 mm gaps open and visible',
          '0.1 mm gap may be fused (acceptable)',
          'No layer delamination or blobs on surfaces',
        ],
      },
      {
        name: 'Surface Quality & Overhang Test',
        purpose: 'Surface finish, overhang performance, and bridging in engineering material',
        criteria: [
          'Top and side surfaces smooth with no blobs or zits',
          'Overhangs up to 60° clean without support',
          'Bridges spanning without major sag',
        ],
      },
      {
        name: 'Thin Wall Test',
        purpose: 'Fine wall resolution down to single-perimeter widths',
        criteria: [
          '0.8 mm and above walls stand freely without gaps',
          'No gaps between perimeters on thicker walls',
          '0.4 mm wall acceptable if machine-limited',
        ],
      },
    ],
    extras: [
      'Download models: All-In-One Calibration Test → makerworld.com/en/models/1469968-all-in-one-calibration-test',
      'Download models: Tolerance Test / Gap-Slicing → makerworld.com/en/models/1667287-tolerance-test-gap-slicing',
      'Download models: Surface Quality Test → makerworld.com/en/models/864242-test-surface-printing-in-just-30-minutes',
      'Download models: Thin Wall Test → makerworld.com/en/models/408194-bambu-all-series-mechine-thin-wall-test',
      'All 4 models must be printed in an engineering material (PETG, ABS, ASA, Nylon, or equivalent)',
      'Document your material brand, grade, and drying procedure',
      'Include caliper measurements for the tolerance test gaps (photo of calipers on part)',
      'Include machine settings screenshot (layer height, temp, speed, cooling)',
      'All parts must be printed on the same machine listed in your profile',
    ],
  },
  3: {
    title: 'Production Maker - Level 3',
    parts: [
      {
        name: 'Business description',
        purpose: 'Overview of your print farm setup and production capacity',
        criteria: [
          'Describe your print farm: number of printers, models, and setup',
          'Describe your typical production capacity (prints per day/week)',
          'Describe your quality control process for batch runs',
          'Describe your packaging and fulfillment workflow',
        ],
      },
      {
        name: 'Print farm photos',
        purpose: 'Visual proof of your production setup',
        criteria: [
          'Wide shot showing all printers in your farm',
          'Close-up of active printers during a print run',
          'Photo of your finished parts storage / packaging area',
          'At least 3 photos required',
        ],
      },
    ],
    extras: [
      'Include your business description directly in the notes field below',
      'Upload at least 3 photos of your print farm (wide shots and detail shots)',
      'Show printers actively running if possible',
      'Production Maker approval includes a 2-week trial period with real jobs',
    ],
  },
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    open:        'bg-emerald-100 text-emerald-800',
    quoted:      'bg-ink-100 text-ink-800',
    accepted:    'bg-violet-100 text-violet-800',
    in_progress: 'bg-amber-100 text-amber-800',
    completed:   'bg-warm-100 text-warm-700',
    cancelled:   'bg-red-100 text-red-800',
    pending:     'bg-amber-100 text-amber-800',
    rejected:    'bg-red-100 text-red-800',
  }
  return map[status] ?? 'bg-warm-100 text-warm-700'
}
