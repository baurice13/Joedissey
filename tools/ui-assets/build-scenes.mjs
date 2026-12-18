import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..', '..');

const RAW_DIR = path.join(ROOT, 'assets-raw');
const OUT_UI_DIR = path.join(ROOT, 'frontend', 'public', 'ui');
const LAYOUT_JSON_PATH = path.join(ROOT, 'frontend', 'src', 'data', 'scene-layouts.json');

const SCENES = {
  chambre: {
    bg: 'bg-chambre.png',
    objects: ['obj-porte', 'obj-tableau', 'obj-bureau', 'obj-carton'],
  },
  coloc: {
    bg: 'bg-3dkr.png',
    objects: ['Obj-perso', 'Obj-acoudoir', 'Obj-table', 'Obj-tapis', 'Obj-cannettes'],
  },
  monde: {
    bg: 'bg-monde.png',
    objects: ['obj-histoire', 'obj-tour', 'obj-events'],
  },
  histoire: {
    bg: 'bg-histoire.png',
    objects: [],
  },
  tour: {
    bg: 'bg-tour.png',
    objects: ['obj-tour-combat', 'obj-tour-prev'],
  },
  combat: {
    bg: 'bg-combat-tapis-degeux.png',
    objects: [],
  },
};

const STANDALONE_ICONS = [
  { src: 'Obj-carte.png', out: 'monde-carte.webp', maxDim: 420 },
  { src: 'Obj-tour.png', out: 'monde-tour.webp', maxDim: 420 },
  { src: 'Obj-interrogation.png', out: 'monde-events.webp', maxDim: 320 },
  { src: 'icon-bureau.png', out: 'nav-bureau.webp', maxDim: 112 },
  { src: 'Icon-chambre.png', out: 'nav-chambre.webp', maxDim: 112 },
  { src: 'icon-3dkr.png', out: 'nav-3dkr.webp', maxDim: 112 },
  { src: 'icon-monde.png', out: 'nav-monde.webp', maxDim: 112 },
  { src: 'Booster-pack-full.png', out: 'booster-full.webp', maxDim: 380 },
  { src: 'btn-primary.png', out: 'btn-primary.webp', maxDim: 520 },
  { src: 'btn-secondary.png', out: 'btn-secondary.webp', maxDim: 520 },
  { src: 'btn-tour-combat.png', out: 'btn-tour-combat.webp', maxDim: 520 },
  { src: 'btn-tour-prev.png', out: 'btn-tour-prev.webp', maxDim: 520 },
  { src: 'btn-pill.png', out: 'btn-pill.webp', maxDim: 300 },
  { src: 'Nav-bar-bg.png', out: 'nav-bar-bg.webp', maxDim: 760 },
  { src: 'nav-tab-active.png', out: 'nav-tab-active.webp', maxDim: 220 },
  { src: 'Modal-frame.png', out: 'modal-frame.webp', maxDim: 720 },
  { src: 'Modal-frame-fond.png', out: 'modal-frame-fond.webp', maxDim: 720 },
  { src: 'Modal-frame-contour.png', out: 'modal-frame-contour.webp', maxDim: 720 },
  { src: 'btn-close.png', out: 'btn-close.webp', maxDim: 96 },
  { src: 'Icon-token.png', out: 'icon-token.webp', maxDim: 96 },
  { src: 'Pentagon-frame-noir.png', out: 'pentagon-frame-noir.webp', maxDim: 220 },
  { src: 'Pentagon-frame-noir-or.png', out: 'pentagon-frame-noir-or.webp', maxDim: 220 },
  { src: 'Pentagon-frame-noir-rouge.png', out: 'pentagon-frame-noir-rouge.webp', maxDim: 220 },
  { src: 'Pentagon-frame-noir-violet.png', out: 'pentagon-frame-noir-violet.webp', maxDim: 220 },
  { src: 'Pentagon-frame-or.png', out: 'pentagon-frame-or.webp', maxDim: 220 },
  { src: 'Pentagon-frame-or-noir.png', out: 'pentagon-frame-or-noir.webp', maxDim: 220 },
  { src: 'Pentagon-frame-or-rouge.png', out: 'pentagon-frame-or-rouge.webp', maxDim: 220 },
  { src: 'Pentagon-frame-or-violet.png', out: 'pentagon-frame-or-violet.webp', maxDim: 220 },
  { src: 'Pentagon-frame-rouge-or.png', out: 'pentagon-frame-rouge-or.webp', maxDim: 220 },
  { src: 'Pentagon-frame-rouge-violet.png', out: 'pentagon-frame-rouge-violet.webp', maxDim: 220 },
  { src: 'Pentagon-frame-violet-noir.png', out: 'pentagon-frame-violet-noir.webp', maxDim: 220 },
  { src: 'Pentagon-frame-violet-or.png', out: 'pentagon-frame-violet-or.webp', maxDim: 220 },
  { src: 'Pentagon-frame-violet-rouge.png', out: 'pentagon-frame-violet-rouge.webp', maxDim: 220 },
  { src: 'Mascot-chigre-gauche.png', out: 'mascot-chigre-gauche.webp', maxDim: 520 },
  { src: 'mascotte-chigre-droite.png', out: 'mascot-chigre-droite.webp', maxDim: 520 },
  { src: 'Mascot-chigre-malicieux.png', out: 'mascot-chigre-malicieux.webp', maxDim: 520 },
  { src: 'btn-help.png', out: 'btn-help.webp', maxDim: 140 },
  { src: 'btn-tuto-back.png', out: 'btn-tuto-back.webp', maxDim: 140 },
  { src: 'btn-tuto-skip.png', out: 'btn-tuto-skip.webp', maxDim: 260 },
];

// Calques empilés à garder à dimensions identiques (sans trim) pour animation multi-calques
const ALIGNED_OVERLAYS = [
  { src: 'Banner-victoire-arriere.png', out: 'banner-victoire-arriere.webp', width: 600 },
  { src: 'Banner-victoire-deco.png', out: 'banner-victoire-deco.webp', width: 600 },
  { src: 'Banner-victoire-texte.png', out: 'banner-victoire-texte.webp', width: 600 },
  { src: 'banner-defaite-arriere.png', out: 'banner-defaite-arriere.webp', width: 600 },
  { src: 'banner-defaite-deco.png', out: 'banner-defaite-deco.webp', width: 600 },
  { src: 'banner-defaite-texte.png', out: 'banner-defaite-texte.webp', width: 600 },
];

/**
 * Recale les 5 frames du haut du booster sur la même ligne de déchirure que Booster-pack-bas.png
 * dans une toile commune 500x860 (100px de marge en haut pour le soulèvement).
 */
async function buildBoosterFrames() {
  const basPath = path.join(RAW_DIR, 'Booster-pack-bas.png');
  const haut1Path = path.join(RAW_DIR, 'Booster-pack-haut1.png');
  if (!fs.existsSync(basPath) || !fs.existsSync(haut1Path)) return;

  const W = 500;
  const HEADROOM = 100;
  const H = 760 + HEADROOM; // 860

  const getBbox = async (filePath) => {
    const { data, info } = await sharp(filePath)
      .ensureAlpha()
      .resize(W, 760, { fit: 'fill' })
      .raw()
      .toBuffer({ resolveWithObject: true });
    let x0 = W, y0 = 760, x1 = 0, y1 = 0;
    for (let y = 0; y < 760; y++) {
      for (let x = 0; x < W; x++) {
        if (data[(y * W + x) * info.channels + 3] > 15) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    return { x0, y0, x1, y1 };
  };

  // Corps du booster (placé à top = HEADROOM)
  const basResized = await sharp(basPath).ensureAlpha().resize(W, 760, { fit: 'fill' }).png().toBuffer();
  const basInfo = await sharp({
    create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: basResized, top: HEADROOM, left: 0 }])
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(path.join(OUT_UI_DIR, 'booster-bas.webp'));
  console.log(`✅ Booster "booster-bas.webp" (${W}x${H}, ${Math.round(basInfo.size / 1024)} Ko)`);

  // Référence de la ligne de déchirure = bord bas + bord droit de haut1
  const refBox = await getBbox(haut1Path);

  for (let i = 1; i <= 5; i++) {
    const framePath = path.join(RAW_DIR, `Booster-pack-haut${i}.png`);
    if (!fs.existsSync(framePath)) continue;
    const box = await getBbox(framePath);

    // Recale chaque frame pour que son bord bas/droit coïncide exactement avec haut1
    const dy = refBox.y1 - box.y1;
    const dx = refBox.x1 - box.x1;

    const cropped = await sharp(framePath)
      .ensureAlpha()
      .resize(W, 760, { fit: 'fill' })
      .extract({
        left: box.x0,
        top: box.y0,
        width: box.x1 - box.x0 + 1,
        height: box.y1 - box.y0 + 1,
      })
      .png()
      .toBuffer();

    const destLeft = Math.max(0, box.x0 + dx);
    const destTop = Math.max(0, HEADROOM + box.y0 + dy);

    const outName = `booster-haut-${i}.webp`;
    const outInfo = await sharp({
      create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: cropped, top: destTop, left: destLeft }])
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(path.join(OUT_UI_DIR, outName));

    console.log(
      `   ↳ ${outName} (${Math.round(outInfo.size / 1024)} Ko) recalé (dx:${dx}, dy:${dy})`,
    );
  }
}

const TARGET_WIDTH = 720;

async function processObjectLayer(rawPath, bgWidth, bgHeight, outWebpPath) {
  // Assure la même dimension que le fond puis détecte la boîte englobante non-transparente
  const { data, info } = await sharp(rawPath)
    .ensureAlpha()
    .resize(bgWidth, bgHeight, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let minX = bgWidth;
  let minY = bgHeight;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < bgHeight; y++) {
    for (let x = 0; x < bgWidth; x++) {
      const alpha = data[(y * bgWidth + x) * info.channels + 3];
      if (alpha > 15) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    throw new Error(`Calque entièrement transparent : ${rawPath}`);
  }

  const pad = 6;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const right = Math.min(bgWidth - 1, maxX + pad);
  const bottom = Math.min(bgHeight - 1, maxY + pad);
  const cropW = right - left + 1;
  const cropH = bottom - top + 1;

  const scale = TARGET_WIDTH / bgWidth;
  const outW = Math.max(1, Math.round(cropW * scale));
  const outH = Math.max(1, Math.round(cropH * scale));

  const outInfo = await sharp(data, {
    raw: { width: bgWidth, height: bgHeight, channels: info.channels },
  })
    .extract({ left, top, width: cropW, height: cropH })
    .resize(outW, outH)
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(outWebpPath);

  return {
    src: `/ui/${path.basename(outWebpPath)}`,
    leftPct: Number(((left / bgWidth) * 100).toFixed(3)),
    topPct: Number(((top / bgHeight) * 100).toFixed(3)),
    widthPct: Number(((cropW / bgWidth) * 100).toFixed(3)),
    heightPct: Number(((cropH / bgHeight) * 100).toFixed(3)),
    sizeKb: Math.round(outInfo.size / 1024),
  };
}

async function main() {
  fs.mkdirSync(OUT_UI_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(LAYOUT_JSON_PATH), { recursive: true });

  const layouts = {};

  for (const [sceneKey, cfg] of Object.entries(SCENES)) {
    const bgPath = path.join(RAW_DIR, cfg.bg);
    if (!fs.existsSync(bgPath)) continue;

    const meta = await sharp(bgPath).metadata();
    const bgW = meta.width;
    const bgH = meta.height;
    const outBgH = Math.round((bgH / bgW) * TARGET_WIDTH);
    const outBgFile = `${cfg.bg.replace(/\.[^.]+$/, '')}.webp`;

    const bgInfo = await sharp(bgPath)
      .resize(TARGET_WIDTH, outBgH)
      .webp({ quality: 82 })
      .toFile(path.join(OUT_UI_DIR, outBgFile));

    console.log(
      `✅ Scène "${sceneKey}" : ${outBgFile} (${TARGET_WIDTH}x${outBgH}, ${Math.round(bgInfo.size / 1024)} Ko)`,
    );

    const objects = {};
    for (const objName of cfg.objects) {
      const objPath = path.join(RAW_DIR, `${objName}.png`);
      if (!fs.existsSync(objPath)) continue;
      const key = objName.toLowerCase();
      const outObjPath = path.join(OUT_UI_DIR, `${key}.webp`);
      const rect = await processObjectLayer(objPath, bgW, bgH, outObjPath);
      objects[key] = rect;
      console.log(
        `   ↳ ${key}.webp (${rect.sizeKb} Ko) @ left:${rect.leftPct}% top:${rect.topPct}% (${rect.widthPct}% × ${rect.heightPct}%)`,
      );
    }

    layouts[sceneKey] = {
      bgSrc: `/ui/${outBgFile}`,
      width: bgW,
      height: bgH,
      objects,
    };
  }

  // Icônes / illustrations autonomes (ex. 3 icônes de Le Monde)
  for (const item of STANDALONE_ICONS) {
    const inPath = path.join(RAW_DIR, item.src);
    if (!fs.existsSync(inPath)) continue;
    const outPath = path.join(OUT_UI_DIR, item.out);
    const trimmed = await sharp(inPath).ensureAlpha().trim().toBuffer();
    const info = await sharp(trimmed)
      .resize(item.maxDim, item.maxDim, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(outPath);
    console.log(`✅ Icône "${item.out}" (${info.width}x${info.height}, ${Math.round(info.size / 1024)} Ko)`);
  }

  for (const item of ALIGNED_OVERLAYS) {
    const inPath = path.join(RAW_DIR, item.src);
    if (!fs.existsSync(inPath)) continue;
    const outPath = path.join(OUT_UI_DIR, item.out);
    const info = await sharp(inPath)
      .ensureAlpha()
      .resize({ width: item.width, withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(outPath);
    console.log(`✅ Bannière "${item.out}" (${info.width}x${info.height}, ${Math.round(info.size / 1024)} Ko)`);
  }

  await buildBoosterFrames();

  // Auto-détection des cartes d'Histoire (bg-histoire.png, bg-histoire-ch1.png, ...)
  const storyMaps = {};
  const rawEntries = fs.existsSync(RAW_DIR) ? fs.readdirSync(RAW_DIR) : [];
  for (const file of rawEntries) {
    const match = file.match(/^bg-(histoire(?:[-_][a-z0-9]+)?)\.(png|jpg|jpeg|webp)$/i);
    if (!match) continue;
    const rawKey = match[1].toLowerCase().replace(/-/g, '_');
    const inPath = path.join(RAW_DIR, file);
    const meta = await sharp(inPath).metadata();
    const outW = Math.min(TARGET_WIDTH, meta.width || TARGET_WIDTH);
    const outH = Math.round(((meta.height || outW) / (meta.width || outW)) * outW);
    const outName = `bg-${rawKey.replace(/_/g, '-')}.webp`;
    const info = await sharp(inPath)
      .resize(outW, outH)
      .webp({ quality: 82 })
      .toFile(path.join(OUT_UI_DIR, outName));
    storyMaps[rawKey] = {
      bgSrc: `/ui/${outName}`,
      width: outW,
      height: outH,
    };
    console.log(
      `✅ Carte Histoire "${rawKey}" : ${outName} (${outW}x${outH}, ${Math.round(info.size / 1024)} Ko)`,
    );
  }
  layouts.storyMaps = storyMaps;

  // Auto-détection des portraits de cinématiques (assets-raw/portrait-*.png ou assets-raw/portraits/*.png)
  // Normalise les espaces/majuscules et préfère les fichiers "(1)" quand un doublon existe (ex. portrait-mec-raid(1).png)
  const portraits = {};
  const portraitMap = new Map();
  const registerPortrait = (rawName, inPath) => {
    const isVariantOne = /\(\d+\)$/.test(rawName.trim());
    const cleanKey = rawName
      .replace(/\(\d+\)/g, '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!cleanKey) return;
    // Si une variante (1) existe, elle remplace la version de base (ex. portrait-mec-raid(1).png)
    if (!portraitMap.has(cleanKey) || isVariantOne) {
      portraitMap.set(cleanKey, { key: cleanKey, inPath });
    }
  };

  for (const file of rawEntries) {
    const match = file.match(/^portrait[-_\s]+(.+)\.(png|jpg|jpeg|webp)$/i);
    if (match) {
      registerPortrait(match[1], path.join(RAW_DIR, file));
    }
  }
  const portraitsDir = path.join(RAW_DIR, 'portraits');
  if (fs.existsSync(portraitsDir)) {
    for (const file of fs.readdirSync(portraitsDir)) {
      const match = file.match(/^(.+)\.(png|jpg|jpeg|webp)$/i);
      if (match) {
        registerPortrait(match[1], path.join(portraitsDir, file));
      }
    }
  }

  for (const item of portraitMap.values()) {
    const outName = `portrait-${item.key}.webp`;
    const outPath = path.join(OUT_UI_DIR, outName);
    const { data, info } = await sharp(item.inPath)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    // Recadrage intelligent basé sur les pixels bien visibles (alpha > 45) pour ignorer les traces de pinceau
    let x0 = info.width;
    let y0 = info.height;
    let x1 = 0;
    let y1 = 0;
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * info.channels + 3] > 45) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }

    let pipeline;
    if (x1 > x0 && y1 > y0) {
      const pad = 6;
      const left = Math.max(0, x0 - pad);
      const top = Math.max(0, y0 - pad);
      const width = Math.min(info.width - left, x1 - x0 + 1 + pad * 2);
      const height = Math.min(info.height - top, y1 - y0 + 1 + pad * 2);
      pipeline = sharp(data, {
        raw: { width: info.width, height: info.height, channels: info.channels },
      }).extract({ left, top, width, height });
    } else {
      pipeline = sharp(item.inPath).ensureAlpha();
    }

    const infoOut = await pipeline
      .resize(560, 620, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 95 })
      .toFile(outPath);
    portraits[item.key] = `/ui/${outName}`;
    console.log(
      `✅ Portrait "${item.key}" : ${outName} (${infoOut.width}x${infoOut.height}, ${Math.round(infoOut.size / 1024)} Ko)`,
    );
  }
  layouts.portraits = portraits;

  fs.writeFileSync(LAYOUT_JSON_PATH, JSON.stringify(layouts, null, 2), 'utf8');
  console.log(`📄 Coordonnées enregistrées dans ${path.relative(ROOT, LAYOUT_JSON_PATH)}`);
}

main().catch((err) => {
  console.error('❌ Erreur build-scenes :', err);
  process.exit(1);
});
