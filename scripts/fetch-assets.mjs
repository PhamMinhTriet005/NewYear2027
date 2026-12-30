import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PLATES_DIR = path.join(ROOT, 'public', 'assets', 'plates');
const ORNAMENTS_DIR = path.join(ROOT, 'public', 'assets', 'ornaments');

const USER_AGENT =
  'TheMeridianOf2027/1.0 (https://github.com/PhamMinhTriet005/NewYear2027; non-commercial hobby observatory project)';

const WIKIMEDIA_PLATES = [
  {
    file: 'whistler-falling-rocket.jpg',
    title: 'File:Whistler-Nocturne_in_black_and_gold.jpg',
    width: 1400,
  },
  {
    file: 'hiroshige-ryogoku-hanabi.jpg',
    title:
      'File:Fireworks_at_Ryogoku_(Ryogoku_Hanabi),_No._98_from_One_Hundred_Famous_Views_of_Edo.jpg',
    width: 1400,
  },
  {
    file: 'royal-fireworks-thames.jpg',
    title: 'File:RoyalFireworks.jpg',
    width: 1400,
  },
  {
    file: 'cellarius-copernicanum.jpg',
    title: 'File:Cellarius_Harmonia_Macrocosmica_-_Planisphaerium_Copernicanum.jpg',
    width: 1500,
  },
  {
    file: 'cellarius-northern-sky.jpg',
    title:
      'File:Cellarius_Harmonia_Macrocosmica_-_Haemisphaerium_Stellatum_Boreale_cum_Subjecto_Haemisphaerio_Terrestri.jpg',
    width: 1500,
  },
  {
    file: 'jamieson-northern-sky.jpg',
    title: 'File:Alexander_Jamieson_Celestial_Atlas-Plate_1.jpg',
    width: 1500,
  },
  {
    file: 'bode-uranographia-gemini.jpg',
    title: 'File:Gemini_(Uranographia_Bode).jpg',
    width: 1500,
  },
  {
    file: 'diderot-horlogerie.png',
    title: 'File:Encyclopedie_volume_3-370.png',
    width: 1200,
  },
  {
    file: 'prague-orloj-1880.jpg',
    title:
      'File:Karel_Ferdinand_Bellmann_-_Prague_Astronomical_Clock_(Orloj)_on_the_Old_Town_Hall,_ca._1880_archival_photograph_(Polona_F.16238-II).jpg',
    width: 1400,
  },
  {
    file: 'milky-way-2mass.jpg',
    title: 'File:Milky_Way_infrared.jpg',
    width: 1600,
  },
];

const MET_PLATES = [
  { file: 'piranesi-girandola.jpg', objectId: 335996 },
  { file: 'manglard-rome-fireworks.jpg', objectId: 385484 },
  { file: 'hague-water-fireworks.jpg', objectId: 351122 },
  { file: 'met-mashhad-astrolabe.jpg', objectId: 451699 },
  { file: 'met-yemen-astrolabe.jpg', objectId: 444408 },
  { file: 'met-augsburg-clock.jpg', objectId: 193624 },
];

const WIKIMEDIA_SVGS = [
  { file: 'serlio-arabesque.svg', title: 'File:Arabesque_tailpiece_from_Serlio_1551.svg' },
  { file: 'fleuron-1909.svg', title: 'File:Art_Nouveau_fleuron.svg' },
  { file: 'aldus-leaf.svg', title: 'File:Aldus_leaf_unicode2766.svg' },
  { file: 'compass-rose.svg', title: 'File:Rose_des_vents.svg' },
  { file: 'astrolabe-psf.svg', title: 'File:Astrolabe_PSF.svg' },
  { file: 'armillary-sphere.svg', title: 'File:Armillary_Sphere_(Heraldry).svg' },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, retries = 4) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: '*/*',
      },
      redirect: 'follow',
    });
    if (res.ok) {
      return res;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < retries) {
      const waitMs = attempt * 1800;
      console.log(
        `  [retry ${attempt}/${retries}] HTTP ${res.status} for ${url}, waiting ${waitMs}ms`,
      );
      await sleep(waitMs);
      continue;
    }
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  throw new Error(`Exhausted retries for ${url}`);
}

async function fileExistsNonEmpty(targetPath, minBytes = 1024) {
  try {
    const info = await stat(targetPath);
    return info.size >= minBytes;
  } catch {
    return false;
  }
}

async function fetchWikimediaInfo(title, width) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    prop: 'imageinfo',
    iiprop: 'url|mime|size',
    titles: title,
  });
  if (width) {
    params.set('iiurlwidth', String(width));
  }
  const apiUrl = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetchWithRetry(apiUrl);
  const data = await res.json();
  const pages = data?.query?.pages ?? {};
  const page = Object.values(pages)[0];
  const info = page?.imageinfo?.[0];
  if (!info || (!info.thumburl && !info.url)) {
    throw new Error(`Wikimedia imageinfo missing for ${title}`);
  }
  return info;
}

async function downloadRaster(url, targetPath, label) {
  const res = await fetchWithRetry(url);
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.startsWith('image/')) {
    throw new Error(`Expected image/* for ${label}, received "${contentType}" from ${url}`);
  }
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.byteLength < 4096) {
    throw new Error(`Suspiciously small image (${bytes.byteLength} B) for ${label}`);
  }
  await writeFile(targetPath, bytes);
  console.log(`  [ok] ${label} (${Math.round(bytes.byteLength / 1024)} KB, ${contentType})`);
}

async function downloadSvg(url, targetPath, label) {
  const res = await fetchWithRetry(url);
  const text = await res.text();
  if (!text.includes('<svg')) {
    throw new Error(`Invalid SVG payload for ${label} from ${url}`);
  }
  await writeFile(targetPath, text, 'utf8');
  console.log(`  [ok] ${label} (${Math.round(Buffer.byteLength(text, 'utf8') / 1024)} KB SVG)`);
}

async function main() {
  const force = process.argv.includes('--force');
  await mkdir(PLATES_DIR, { recursive: true });
  await mkdir(ORNAMENTS_DIR, { recursive: true });

  console.log('Fetching Wikimedia Commons archival plates...');
  for (const item of WIKIMEDIA_PLATES) {
    const dest = path.join(PLATES_DIR, item.file);
    if (!force && (await fileExistsNonEmpty(dest, 4096))) {
      console.log(`  [cached] ${item.file}`);
      continue;
    }
    const info = await fetchWikimediaInfo(item.title, item.width);
    const chosenUrl = info.thumburl ?? info.url;
    await downloadRaster(chosenUrl, dest, item.file);
    await sleep(450);
  }

  console.log('Fetching Metropolitan Museum of Art Open Access CC0 plates...');
  for (const item of MET_PLATES) {
    const dest = path.join(PLATES_DIR, item.file);
    if (!force && (await fileExistsNonEmpty(dest, 4096))) {
      console.log(`  [cached] ${item.file}`);
      continue;
    }
    const metaUrl = `https://collectionapi.metmuseum.org/public/collection/v1/objects/${item.objectId}`;
    const res = await fetchWithRetry(metaUrl);
    const meta = await res.json();
    if (!meta.isPublicDomain) {
      throw new Error(`Met object #${item.objectId} is not marked Public Domain!`);
    }
    const imgUrl = meta.primaryImageSmall || meta.primaryImage;
    if (!imgUrl) {
      throw new Error(`Met object #${item.objectId} has no Open Access image URL`);
    }
    await downloadRaster(imgUrl, dest, `${item.file} (Met #${item.objectId})`);
    await sleep(350);
  }

  console.log('Fetching Wikimedia Commons historical SVG ornaments...');
  for (const item of WIKIMEDIA_SVGS) {
    const dest = path.join(ORNAMENTS_DIR, item.file);
    if (!force && (await fileExistsNonEmpty(dest, 256))) {
      console.log(`  [cached] ${item.file}`);
      continue;
    }
    const info = await fetchWikimediaInfo(item.title);
    await downloadSvg(info.url, dest, item.file);
    await sleep(400);
  }

  console.log('All 16 global archival plates and 6 historical SVG ornaments verified cleanly.');
}

main().catch((err) => {
  console.error('Asset fetch failed:', err);
  process.exit(1);
});
