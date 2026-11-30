import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function parseArgs(argv) {
  const only = new Set();
  const force = new Set();
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--only' && argv[i + 1]) {
      for (const part of argv[++i].split(',')) {
        if (part.trim()) only.add(part.trim());
      }
    } else if (arg === '--force' && argv[i + 1]) {
      for (const part of argv[++i].split(',')) {
        if (part.trim()) force.add(part.trim());
      }
    }
  }
  return { only, force, dryRun };
}

function resolveMmxEntry() {
  if (process.env.MMX_MJS && fs.existsSync(process.env.MMX_MJS)) {
    return process.env.MMX_MJS;
  }
  const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
  const candidate = path.join(globalRoot, 'mmx-cli', 'dist', 'mmx.mjs');
  if (!fs.existsSync(candidate)) {
    throw new Error(
      `mmx-cli not found at ${candidate}. Run "npm install -g mmx-cli" or set MMX_MJS.`
    );
  }
  return candidate;
}

function runMmx(mmxPath, args) {
  return execFileSync(process.execPath, [mmxPath, ...args, '--non-interactive'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    maxBuffer: 20 * 1024 * 1024,
  });
}

function discoverManifests() {
  const pattern = 'src/levels/*/media.json';
  const found = fs.globSync(pattern, { cwd: ROOT });
  return found.map((rel) => path.join(ROOT, rel)).sort();
}

function resolvePublicOut(outRel) {
  const clean = outRel.replace(/^\/+/, '');
  return path.join(PUBLIC_DIR, clean);
}

async function generateSpeech(mmxPath, item, outAbs, dryRun) {
  if (dryRun) {
    console.log(`[dry-run][speech] ${item.id} -> ${item.out} (voice=${item.voice})`);
    return;
  }
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const tmpTxt = path.join(os.tmpdir(), `mmx-tts-${item.id}-${Date.now()}.txt`);
  fs.writeFileSync(tmpTxt, item.text, 'utf8');
  try {
    const args = [
      'speech',
      'synthesize',
      '--text-file',
      tmpTxt,
      '--voice',
      item.voice,
      '--out',
      outAbs,
    ];
    if (item.model) args.push('--model', String(item.model));
    if (item.speed !== undefined) args.push('--speed', String(item.speed));
    if (item.pitch !== undefined) args.push('--pitch', String(item.pitch));
    if (item.emotion) args.push('--emotion', String(item.emotion));
    if (item.language) args.push('--language', String(item.language));
    runMmx(mmxPath, args);
    console.log(`[ok][speech] ${item.id} -> ${item.out}`);
  } finally {
    if (fs.existsSync(tmpTxt)) fs.unlinkSync(tmpTxt);
  }
}

async function generateImage(mmxPath, item, outAbs, dryRun) {
  if (dryRun) {
    console.log(
      `[dry-run][image] ${item.id} -> ${item.out} (aspect=${item.aspectRatio || '1:1'})`
    );
    return;
  }
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const tmpRaw = path.join(os.tmpdir(), `mmx-img-${item.id}-${Date.now()}.jpg`);
  try {
    const args = [
      'image',
      'generate',
      '--model',
      item.model || 'image-01',
      '--prompt',
      item.prompt,
      '--aspect-ratio',
      item.aspectRatio || '1:1',
      '--out',
      tmpRaw,
    ];
    if (item.seed !== undefined) args.push('--seed', String(item.seed));
    runMmx(mmxPath, args);

    if (!fs.existsSync(tmpRaw)) {
      throw new Error(`Expected temp image at ${tmpRaw} was not created`);
    }

    let pipeline = sharp(tmpRaw);
    if (item.resize) {
      const dim = Number(item.resize);
      pipeline = pipeline.resize(dim, dim, { fit: 'cover', position: 'attention' });
    } else {
      pipeline = pipeline.resize({
        width: 1600,
        height: 1600,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    if (outAbs.toLowerCase().endsWith('.webp')) {
      await pipeline.webp({ quality: 84 }).toFile(outAbs);
    } else if (outAbs.toLowerCase().endsWith('.png')) {
      await pipeline.png().toFile(outAbs);
    } else {
      await pipeline.jpeg({ quality: 86 }).toFile(outAbs);
    }
    console.log(`[ok][image] ${item.id} -> ${item.out}`);
  } finally {
    if (fs.existsSync(tmpRaw)) fs.unlinkSync(tmpRaw);
  }
}

async function generateVideo(mmxPath, item, outAbs, dryRun) {
  if (dryRun) {
    console.log(`[dry-run][video] ${item.id} -> ${item.out}`);
    return;
  }
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  let tempFrame = null;
  try {
    const args = ['video', 'generate', '--prompt', item.prompt, '--download', outAbs];
    if (item.model) args.push('--model', item.model);
    if (item.duration) args.push('--duration', String(item.duration));
    if (item.resolution) args.push('--resolution', String(item.resolution));
    if (item.ratio) args.push('--ratio', String(item.ratio));

    if (item.image) {
      const imgAbs = resolvePublicOut(item.image);
      if (!fs.existsSync(imgAbs)) {
        throw new Error(`Reference start image missing: ${imgAbs}`);
      }
      if (imgAbs.toLowerCase().endsWith('.webp')) {
        tempFrame = path.join(os.tmpdir(), `mmx-vframe-${item.id}-${Date.now()}.jpg`);
        await sharp(imgAbs).jpeg({ quality: 92 }).toFile(tempFrame);
        args.push('--image', tempFrame);
      } else {
        args.push('--image', imgAbs);
      }
    }

    runMmx(mmxPath, args);
    console.log(`[ok][video] ${item.id} -> ${item.out}`);
  } finally {
    if (tempFrame && fs.existsSync(tempFrame)) fs.unlinkSync(tempFrame);
  }
}

async function main() {
  const { only, force, dryRun } = parseArgs(process.argv.slice(2));
  const mmxPath = resolveMmxEntry();
  const manifests = discoverManifests();

  if (manifests.length === 0) {
    console.log('No media.json manifests found under src/levels/*/.');
    return;
  }

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const manifestPath of manifests) {
    const levelDirName = path.basename(path.dirname(manifestPath));
    if (only.size > 0 && !only.has(levelDirName)) continue;

    const spec = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const imageItems = Array.isArray(spec.image) ? spec.image : [];
    const speechItems = Array.isArray(spec.speech) ? spec.speech : [];
    const videoItems = Array.isArray(spec.video) ? spec.video : [];

    // Order: image -> speech -> video (videos may reference generated images)
    const tasks = [
      ...imageItems.map((item) => ({ kind: 'image', item })),
      ...speechItems.map((item) => ({ kind: 'speech', item })),
      ...videoItems.map((item) => ({ kind: 'video', item })),
    ];

    for (const { kind, item } of tasks) {
      const outAbs = resolvePublicOut(item.out);
      const shouldForce = force.has('all') || force.has(item.id);
      if (!shouldForce && fs.existsSync(outAbs) && fs.statSync(outAbs).size > 0) {
        console.log(`[skip][${kind}] ${item.id} (${item.out} exists)`);
        skipped += 1;
        continue;
      }

      try {
        if (kind === 'image') await generateImage(mmxPath, item, outAbs, dryRun);
        else if (kind === 'speech') await generateSpeech(mmxPath, item, outAbs, dryRun);
        else if (kind === 'video') await generateVideo(mmxPath, item, outAbs, dryRun);
        generated += 1;
      } catch (err) {
        failed += 1;
        const detail = err?.stderr || err?.message || String(err);
        console.error(`[fail][${kind}] ${item.id}: ${detail}`);
      }
    }
  }

  console.log(
    `Media pipeline summary: generated=${generated}, skipped=${skipped}, failed=${failed}`
  );
  if (failed > 0) process.exitCode = 1;
}

await main();
