import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SKILLS } from './skills.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

const CSV_PATH = path.join(ROOT, 'data', 'cards.csv');
const RAW_PHOTOS_DIR = path.join(ROOT, 'assets-raw', 'photos');
const RAW_TOKENS_DIR = path.join(ROOT, 'assets-raw', 'tokens');
const DIST_FULL_DIR = path.join(ROOT, 'dist-cards', 'full');
const DIST_THUMB_DIR = path.join(ROOT, 'dist-cards', 'thumb');
const DIST_TOKEN_DIR = path.join(ROOT, 'dist-cards', 'token');
const SHARED_JSON_PATH = path.join(ROOT, 'shared', 'data', 'cards.json');
const TGCLOUD_CARDS_DATA_PATH = path.join(ROOT, 'tgcloud', 'lib', 'cards-data.js');

const RARITY_META = {
  common: {
    symbol: '●',
    label: 'COMMUNE',
    bg: '#FFFDF5',
    frame: '#111111',
    accent: '#FFD600',
    badgeBg: '#111111',
    badgeText: '#FFD600',
  },
  uncommon: {
    symbol: '◆',
    label: 'PEU COMMUNE',
    bg: '#FFF9D6',
    frame: '#111111',
    accent: '#F5B700',
    badgeBg: '#1E5F74',
    badgeText: '#FFFDF5',
  },
  rare: {
    symbol: '★',
    label: 'RARE',
    bg: '#FFE97F',
    frame: '#111111',
    accent: '#E63946',
    badgeBg: '#E63946',
    badgeText: '#FFFDF5',
  },
  ultra_rare: {
    symbol: '★★',
    label: 'ULTRA RARE',
    bg: '#111111',
    frame: '#FFD600',
    accent: '#FFD600',
    badgeBg: '#FFD600',
    badgeText: '#111111',
  },
  secret: {
    symbol: '👑',
    label: 'SECRÈTE',
    bg: '#1A1400',
    frame: '#FFD600',
    accent: '#FFE55C',
    badgeBg: '#FFD600',
    badgeText: '#111111',
  },
};

const FAMILY_META = {
  perq: { label: 'PERQ', glyph: '🥁', stripe: '#F4A261' },
  cuivres_gros: { label: 'GROS CUIVRES', glyph: '📯', stripe: '#E76F51' },
  cuivres_aigus: { label: 'CUIVRES AIGUS', glyph: '🎺', stripe: '#FFD600' },
  bois: { label: 'BOIS', glyph: '🎷', stripe: '#2A9D8F' },
  joker: { label: 'JOKER', glyph: '⭐', stripe: '#8338EC' },
};

const LOGO_META = {
  baj: { short: 'BAJ', bg: '#FFD600', fg: '#111111' },
  obb: { short: 'OBB', bg: '#1D3557', fg: '#FFFDF5' },
  vcp: { short: 'VCP', bg: '#D62828', fg: '#FFFDF5' },
  cs: { short: 'CS', bg: '#7A003C', fg: '#FFFDF5' },
};

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Parseur CSV léger supportant les champs entre guillemets */
function parseCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  const parseLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line, idx) => {
    const values = parseLine(line);
    const row = { __line: idx + 2 };
    headers.forEach((h, i) => {
      row[h] = values[i] ?? '';
    });
    return row;
  });
}

function computePowerScore(hp, atk, spd, activeSkillId, passiveSkillId) {
  const activeCost = activeSkillId ? (SKILLS[activeSkillId]?.powerCost ?? 0) : 0;
  const passiveCost = passiveSkillId ? (SKILLS[passiveSkillId]?.powerCost ?? 0) : 0;
  return Math.round((hp / 4 + atk * 1.2 + spd * 1.5 + activeCost + passiveCost) * 10) / 10;
}

/** Crée une illustration placeholder style affiche/fanzine (zéro IA) quand la photo brute est absente */
function buildPlaceholderArtSvg(card, width, height) {
  const fam = FAMILY_META[card.family] || FAMILY_META.joker;
  const rar = RARITY_META[card.rarity] || RARITY_META.common;
  const isDark = card.renderMode === 'fullart';
  const bg = isDark ? '#181818' : '#FFFDF5';
  const ink = isDark ? '#FFD600' : '#111111';
  const initials = card.name
    .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const circleCy = isDark ? height * 0.36 : height * 0.42;
  const badgeY = isDark ? height * 0.61 : height * 0.72;
  const subTextY = isDark ? height * 0.7 : height * 0.87;

  return `
    <g>
      <rect x="0" y="0" width="${width}" height="${height}" fill="${bg}"/>
      <!-- Rayures diagonales fanzine -->
      <defs>
        <pattern id="diag_${escapeXml(card.id)}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="12" height="24" fill="${fam.stripe}" fill-opacity="${isDark ? '0.22' : '0.18'}"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="${width}" height="${height}" fill="url(#diag_${escapeXml(card.id)})"/>
      <!-- Forme géométrique centrale -->
      <circle cx="${width / 2}" cy="${circleCy}" r="${Math.min(width, height) * 0.28}" fill="${rar.accent}" stroke="#111111" stroke-width="6"/>
      <circle cx="${width / 2 + 8}" cy="${circleCy + 8}" r="${Math.min(width, height) * 0.28}" fill="none" stroke="#111111" stroke-width="3" stroke-dasharray="10 8"/>
      <text x="${width / 2}" y="${circleCy + Math.round(width * 0.08)}" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-size="${Math.round(width * 0.21)}" font-weight="900" fill="#111111">${escapeXml(initials)}</text>
      <rect x="${width / 2 - 110}" y="${badgeY}" width="220" height="36" rx="4" fill="#111111"/>
      <text x="${width / 2}" y="${badgeY + 24}" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" letter-spacing="1.5" fill="#FFD600">${escapeXml(fam.label)}</text>
      <text x="${width / 2}" y="${subTextY}" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="${isDark ? '#FFFDF5' : '#444444'}">PLACEHOLDER · PHOTO À AJOUTER</text>
    </g>
  `;
}

function buildStandardOverlaySvg(card, hasPhoto) {
  const rar = RARITY_META[card.rarity];
  const logo = LOGO_META[card.logo] || { short: card.logo.toUpperCase().slice(0, 4), bg: '#FFD600', fg: '#111111' };
  const serial = `${card.setCode} ${card.number}/1000`;

  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="700" viewBox="0 0 500 700">
      <!-- Fond papier & bordure néo-brutaliste -->
      <rect x="0" y="0" width="500" height="700" fill="${rar.bg}"/>
      <rect x="10" y="10" width="480" height="680" rx="16" fill="${rar.bg}" stroke="${rar.frame}" stroke-width="10"/>

      <!-- Bandeau supérieur : Nom (laisse de la place en haut à droite pour l'icône de pouvoir Option A) -->
      <rect x="24" y="24" width="380" height="58" rx="8" fill="#111111"/>
      <rect x="20" y="20" width="380" height="58" rx="8" fill="${rar.accent}" stroke="#111111" stroke-width="4"/>
      <text x="36" y="58" font-family="Arial Black, Impact, sans-serif" font-size="25" font-weight="900" fill="#111111">${escapeXml(card.name.slice(0, 22))}</text>

      <!-- Cadre photo (452 x 370) -->
      <g transform="translate(24, 96)">
        ${hasPhoto ? '' : buildPlaceholderArtSvg(card, 452, 370)}
        <rect x="0" y="0" width="452" height="370" rx="8" fill="none" stroke="#111111" stroke-width="5"/>
      </g>

      <!-- Bandeau Lore / Info (laisse le bas dégagé pour les badges PV/ATQ/VIT Option A) -->
      <rect x="28" y="484" width="448" height="96" rx="8" fill="#111111"/>
      <rect x="24" y="480" width="448" height="96" rx="8" fill="#FFFDF5" stroke="#111111" stroke-width="4"/>
      <text x="40" y="518" font-family="Arial Black, sans-serif" font-size="20" font-weight="900" fill="#111111">${escapeXml(card.infoLine1.slice(0, 34))}</text>
      <text x="40" y="552" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#333333">${escapeXml(card.infoLine2.slice(0, 38))}</text>

      <!-- Logo unique (1 seul par carte) à droite du bandeau lore -->
      <rect x="404" y="494" width="56" height="56" rx="8" fill="${logo.bg}" stroke="#111111" stroke-width="3.5"/>
      <text x="432" y="530" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="19" font-weight="900" fill="${logo.fg}">${escapeXml(logo.short)}</text>

      <!-- Pied de carte : Rareté + Numéro de série (bande réservée sous les badges Option A) -->
      <rect x="24" y="644" width="452" height="32" rx="6" fill="#111111"/>
      <text x="38" y="666" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" fill="#FFD600">${escapeXml(rar.symbol)} ${escapeXml(rar.label)}</text>
      <text x="462" y="666" text-anchor="end" font-family="Consolas, monospace" font-size="15" font-weight="700" fill="#FFFDF5">${escapeXml(serial)}</text>
    </svg>
  `);
}

function buildFullartOverlaySvg(card, hasPhoto) {
  const rar = RARITY_META[card.rarity];
  const logo = LOGO_META[card.logo] || { short: card.logo.toUpperCase().slice(0, 4), bg: '#FFD600', fg: '#111111' };
  const serial = `${card.setCode} ${card.number}/1000`;
  const isSecret = card.rarity === 'secret';

  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="700" viewBox="0 0 500 700">
      ${hasPhoto ? '' : buildPlaceholderArtSvg(card, 500, 700)}

      <!-- Cadre doré / noir Full Art -->
      <rect x="8" y="8" width="484" height="684" rx="18" fill="none" stroke="${isSecret ? '#FFD600' : '#111111'}" stroke-width="12"/>
      <rect x="16" y="16" width="468" height="668" rx="12" fill="none" stroke="${isSecret ? '#111111' : '#FFD600'}" stroke-width="4"/>

      <!-- Bandeau bas homogène (nom + lore court + logo unique + série) -->
      <rect x="24" y="512" width="452" height="70" rx="10" fill="#111111" fill-opacity="0.92" stroke="#FFD600" stroke-width="3.5"/>
      <text x="40" y="544" font-family="Arial Black, Impact, sans-serif" font-size="24" font-weight="900" fill="#FFD600">${escapeXml(card.name.slice(0, 22))}</text>
      <text x="40" y="570" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#FFFDF5">${escapeXml(card.infoLine1.slice(0, 36))}</text>

      <!-- Logo unique -->
      <rect x="410" y="522" width="54" height="50" rx="8" fill="${logo.bg}" stroke="#FFD600" stroke-width="2.5"/>
      <text x="437" y="554" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="18" font-weight="900" fill="${logo.fg}">${escapeXml(logo.short)}</text>

      <!-- Pied de carte -->
      <rect x="24" y="644" width="452" height="32" rx="6" fill="#111111" fill-opacity="0.95" stroke="#FFD600" stroke-width="2"/>
      <text x="38" y="666" font-family="Arial Black, sans-serif" font-size="16" font-weight="900" fill="#FFD600">${escapeXml(rar.symbol)} ${escapeXml(rar.label)}</text>
      <text x="462" y="666" text-anchor="end" font-family="Consolas, monospace" font-size="15" font-weight="700" fill="#FFFDF5">${escapeXml(serial)}</text>
    </svg>
  `);
}

async function generateCardImages(card, photoFile) {
  const photoPath = photoFile ? path.join(RAW_PHOTOS_DIR, photoFile) : null;
  const hasPhoto = Boolean(photoPath && fs.existsSync(photoPath));

  let pipeline;
  if (card.renderMode === 'fullart') {
    const overlay = buildFullartOverlaySvg(card, hasPhoto);
    if (hasPhoto) {
      pipeline = sharp(photoPath)
        .resize(500, 700, { fit: 'cover', position: 'centre' })
        .composite([{ input: overlay, top: 0, left: 0 }]);
    } else {
      pipeline = sharp(overlay);
    }
  } else {
    const overlay = buildStandardOverlaySvg(card, hasPhoto);
    if (hasPhoto) {
      const croppedPhoto = await sharp(photoPath)
        .resize(452, 370, { fit: 'cover', position: 'centre' })
        .png()
        .toBuffer();
      pipeline = sharp(overlay).composite([{ input: croppedPhoto, top: 96, left: 24 }]);
    } else {
      pipeline = sharp(overlay);
    }
  }

  const fullBuffer = await pipeline.webp({ quality: 82 }).toBuffer();
  const thumbBuffer = await sharp(fullBuffer).resize(220, 308).webp({ quality: 75 }).toBuffer();

  // Pion hexagone pré-recadré (160x160) : utilise assets-raw/tokens/<id>.png si présent,
  // sinon recadre intelligemment la photo brute ou le haut de la carte.
  const customTokenPath = path.join(RAW_TOKENS_DIR, `${card.id}.png`);
  let tokenBuffer;
  if (fs.existsSync(customTokenPath)) {
    tokenBuffer = await sharp(customTokenPath)
      .resize(160, 160, { fit: 'cover', position: 'centre' })
      .webp({ quality: 78 })
      .toBuffer();
  } else if (hasPhoto) {
    tokenBuffer = await sharp(photoPath)
      .resize(160, 160, { fit: 'cover', position: 'attention' })
      .webp({ quality: 78 })
      .toBuffer();
  } else {
    // Recadre sur l'emblème central de la carte placeholder (zone photo)
    const cropTop = card.renderMode === 'fullart' ? 75 : 96;
    tokenBuffer = await sharp(fullBuffer)
      .extract({ left: 40, top: cropTop, width: 420, height: 370 })
      .resize(160, 160, { fit: 'cover', position: 'centre' })
      .webp({ quality: 78 })
      .toBuffer();
  }

  fs.writeFileSync(path.join(DIST_FULL_DIR, `${card.id}.webp`), fullBuffer);
  fs.writeFileSync(path.join(DIST_THUMB_DIR, `${card.id}.webp`), thumbBuffer);
  fs.writeFileSync(path.join(DIST_TOKEN_DIR, `${card.id}.webp`), tokenBuffer);

  return {
    fullBytes: fullBuffer.length,
    thumbBytes: thumbBuffer.length,
    tokenBytes: tokenBuffer.length,
    hasPhoto,
  };
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`❌ Fichier introuvable : ${CSV_PATH}`);
    process.exit(1);
  }

  for (const dir of [
    DIST_FULL_DIR,
    DIST_THUMB_DIR,
    DIST_TOKEN_DIR,
    path.dirname(SHARED_JSON_PATH),
  ]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const rows = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
  const seenIds = new Set();
  const cards = [];
  const warnings = [];
  let totalFullBytes = 0;
  let totalThumbBytes = 0;
  let totalTokenBytes = 0;

  for (const row of rows) {
    const id = row.id;
    if (!id) throw new Error(`Ligne ${row.__line} : id manquant`);
    if (seenIds.has(id)) throw new Error(`Ligne ${row.__line} : id en doublon (${id})`);
    seenIds.add(id);

    if (!RARITY_META[row.rarity]) {
      throw new Error(`Ligne ${row.__line} (${id}) : rareté invalide "${row.rarity}"`);
    }
    if (!['standard', 'fullart'].includes(row.render_mode)) {
      throw new Error(`Ligne ${row.__line} (${id}) : render_mode invalide "${row.render_mode}"`);
    }
    if (!row.logo || row.logo.includes('|') || row.logo.includes(';')) {
      throw new Error(`Ligne ${row.__line} (${id}) : exactement 1 logo requis par carte ("${row.logo}")`);
    }

    const activeSkillId = row.active_skill_id || null;
    const passiveSkillId = row.passive_skill_id || null;
    if (activeSkillId && !SKILLS[activeSkillId]) {
      throw new Error(`Ligne ${row.__line} (${id}) : active_skill_id inconnu "${activeSkillId}"`);
    }
    if (passiveSkillId && !SKILLS[passiveSkillId]) {
      throw new Error(`Ligne ${row.__line} (${id}) : passive_skill_id inconnu "${passiveSkillId}"`);
    }

    const hp = Number(row.hp);
    const atk = Number(row.atk);
    const spd = Number(row.spd);
    const energyCost = Number(row.energy_cost || 0);
    const powerScore = computePowerScore(hp, atk, spd, activeSkillId, passiveSkillId);

    if (powerScore < 92 || powerScore > 108) {
      warnings.push(`⚠️  ${id} (${row.name}) : score de budget = ${powerScore} (cible ~100 ± 5)`);
    }

    const card = {
      id,
      baseCardId: row.base_card_id || id,
      setCode: row.set_code || 'BAJ-2026-01',
      number: row.number || '000',
      name: row.name,
      renderMode: row.render_mode,
      rarity: row.rarity,
      category: row.category || 'member',
      infoLine1: row.info_line1 || '',
      infoLine2: row.info_line2 || '',
      logo: row.logo,
      family: row.family || 'joker',
      hp,
      atk,
      spd,
      energyCost,
      activeSkillId,
      passiveSkillId,
      exclusiveSource: row.exclusive_source || null,
      powerScore,
      thumbPath: `thumb/${id}.webp`,
      fullPath: `full/${id}.webp`,
      tokenPath: `token/${id}.webp`,
    };

    const stats = await generateCardImages(card, row.photo_file);
    totalFullBytes += stats.fullBytes;
    totalThumbBytes += stats.thumbBytes;
    totalTokenBytes += stats.tokenBytes;
    cards.push(card);
  }

  const catalog = {
    generatedAt: new Date().toISOString(),
    setCode: cards[0]?.setCode || 'BAJ-2026-01',
    totalCards: cards.length,
    skills: SKILLS,
    cards,
  };

  fs.writeFileSync(SHARED_JSON_PATH, JSON.stringify(catalog, null, 2), 'utf8');

  // Génère un module JS léger côté serveur tgcloud (pour tirage anti-cheat + moteur combat)
  fs.mkdirSync(path.dirname(TGCLOUD_CARDS_DATA_PATH), { recursive: true });
  const boosterPool = { common: [], uncommon: [], rare: [], ultra_rare: [], secret: [] };
  const allCardsLite = [];
  const cardsById = {};
  for (const c of cards) {
    const lite = {
      id: c.id,
      baseCardId: c.baseCardId,
      name: c.name,
      rarity: c.rarity,
      hp: c.hp,
      atk: c.atk,
      spd: c.spd,
      energyCost: c.energyCost,
      activeSkillId: c.activeSkillId,
      passiveSkillId: c.passiveSkillId,
      exclusiveSource: c.exclusiveSource,
    };
    allCardsLite.push(lite);
    cardsById[c.id] = lite;
    if (!c.exclusiveSource && boosterPool[c.rarity]) {
      boosterPool[c.rarity].push(c.id);
    }
  }
  const serverModule = `// Généré automatiquement par tools/card-generator/index.mjs — ne pas éditer à la main.\nexport const BOOSTER_POOL = ${JSON.stringify(boosterPool, null, 2)};\nexport const CARDS_META = ${JSON.stringify(allCardsLite)};\nexport const CARDS_BY_ID = ${JSON.stringify(cardsById)};\n`;
  fs.writeFileSync(TGCLOUD_CARDS_DATA_PATH, serverModule, 'utf8');

  console.log(`✅ ${cards.length} cartes générées avec succès !`);
  console.log(`   - full/  : ${(totalFullBytes / 1024).toFixed(1)} Ko total (moy. ${(totalFullBytes / cards.length / 1024).toFixed(1)} Ko/carte)`);
  console.log(`   - thumb/ : ${(totalThumbBytes / 1024).toFixed(1)} Ko total (moy. ${(totalThumbBytes / cards.length / 1024).toFixed(1)} Ko/carte)`);
  console.log(`   - token/ : ${(totalTokenBytes / 1024).toFixed(1)} Ko total (moy. ${(totalTokenBytes / cards.length / 1024).toFixed(1)} Ko/pion)`);
  console.log(`   - JSON   : ${path.relative(ROOT, SHARED_JSON_PATH)}`);
  if (warnings.length > 0) {
    console.log('\nAvertissements d’équilibrage :');
    warnings.forEach((w) => console.log('  ' + w));
  }
}

main().catch((err) => {
  console.error('❌ Erreur lors de la génération :', err.message);
  process.exit(1);
});
