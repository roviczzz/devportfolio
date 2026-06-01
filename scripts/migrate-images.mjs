import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync } from 'fs';
import { resolve, extname } from 'path';
import { fileURLToPath } from 'url';


const __dirname = resolve(fileURLToPath(import.meta.url), '..');
const PUBLIC = resolve(__dirname, '..', 'public');

const FOLDERS = {
  gallery: {
    dir: resolve(PUBLIC, 'gallery'),
    files: [
      'IMG_7462.JPG',
      '4383c48ac4464ac7dd230f60ed7031e2dbdc5885.jpg',
      'a_man_riding_a_horse.jpg',
      'f1102514704.png',
      'car.jpg',
      'vv005ypibiy61.png',
    ],
    bucketPath: 'gallery',
    widgetName: 'Interactables',
    configKey: 'gallery',
  },
  'photo-self': {
    dir: resolve(PUBLIC, 'photo-self'),
    files: [
      'photo-2.webp',
      'photo-3.webp',
      'photo-4.webp',
      'photo-5.webp',
      'photo-6.webp',
    ],
    bucketPath: 'photo-self',
    widgetName: 'Gallery',
    configKey: 'photos',
  },
  desk: {
    dir: resolve(PUBLIC, 'desk'),
    files: [
      'cat-box.png',
      'cat-fish.png',
      'deer.png',
      'mc-skeleton.png',
      'tom.png',
    ],
    bucketPath: 'desk',
    widgetName: 'Desk Items',
    configKey: 'images',
  },
};

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.service_role;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing VITE_SUPABASE_URL or service_role in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function uploadFile(filePath, fileContent, contentType) {
  const { error } = await supabase.storage
    .from('portfolio-assets')
    .upload(filePath, fileContent, {
      contentType,
      upsert: true,
    });

  if (error) {
    console.error(`  Upload failed for ${filePath}:`, error.message);
    return null;
  }

  const { data: { publicUrl } } = supabase.storage
    .from('portfolio-assets')
    .getPublicUrl(filePath);

  return publicUrl;
}

async function main() {
  console.log('Using service_role key (admin mode)\n');

  const updatedConfigs = {};

  for (const [name, folder] of Object.entries(FOLDERS)) {
    console.log(`\nUploading ${name} images...`);
    const urls = [];

    for (const file of folder.files) {
      const filePath = resolve(folder.dir, file);
      const ext = extname(file).toLowerCase();
      const contentTypeMap = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.gif': 'image/gif',
        '.heif': 'image/heif',
      };
      const contentType = contentTypeMap[ext] || 'application/octet-stream';
      const storagePath = `${folder.bucketPath}/${file}`;

      try {
        const content = readFileSync(filePath);
        console.log(`  Uploading ${file}...`);
        const url = await uploadFile(storagePath, content, contentType);
        if (url) {
          urls.push(url);
          console.log(`  -> ${url}`);
        }
      } catch (err) {
        console.error(`  Failed to read ${file}: ${err.message}`);
      }
    }

    if (urls.length > 0) {
      updatedConfigs[folder.widgetName] = {
        configKey: folder.configKey,
        urls,
      };
    }
  }

  console.log('\n\nUpdating widget configs...');
  for (const [widgetName, update] of Object.entries(updatedConfigs)) {
    const { data: widgets } = await supabase
      .from('widgets')
      .select('id, name, config')
      .eq('name', widgetName);

    if (!widgets || widgets.length === 0) {
      console.log(`  Widget "${widgetName}" not found, skipping`);
      continue;
    }

    for (const widget of widgets) {
      const newConfig = {
        ...widget.config,
        [update.configKey]: update.urls,
      };

      const { error } = await supabase
        .from('widgets')
        .update({ config: newConfig })
        .eq('id', widget.id);

      if (error) {
        console.error(`  Failed to update "${widgetName}": ${error.message}`);
      } else {
        console.log(`  Updated "${widgetName}" config.${update.configKey} with ${update.urls.length} URLs`);
      }
    }
  }

  console.log('\nMigration complete!');
}

main().catch(console.error);
