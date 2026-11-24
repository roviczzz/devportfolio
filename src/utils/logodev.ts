import { supabase } from './supabase';

export const TECH_DOMAIN_MAP: Record<string, string> = {
  javascript: 'javascript.com',
  js: 'javascript.com',
  typescript: 'typescriptlang.org',
  ts: 'typescriptlang.org',
  react: 'react.dev',
  'react.js': 'react.dev',
  reactjs: 'react.dev',
  'tailwind css': 'tailwindcss.com',
  tailwindcss: 'tailwindcss.com',
  tailwind: 'tailwindcss.com',
  svelte: 'svelte.dev',
  sveltekit: 'svelte.dev',
  tauri: 'tauri.app',
  liquid: 'shopify.com',
  'next.js': 'nextjs.org',
  nextjs: 'nextjs.org',
  'vue.js': 'vuejs.org',
  vuejs: 'vuejs.org',
  vue: 'vuejs.org',
  'node.js': 'nodejs.org',
  nodejs: 'nodejs.org',
  node: 'nodejs.org',
  postgressql: 'postgresql.org',
  postgresql: 'postgresql.org',
  postgres: 'postgresql.org',
  mongodb: 'mongodb.com',
  mongo: 'mongodb.com',
  supabase: 'supabase.com',
  firebase: 'firebase.google.com',
  mysql: 'mysql.com',
  sqlite: 'sqlite.org',
  prisma: 'prisma.io',
  digitalocean: 'digitalocean.com',
  aws: 'aws.amazon.com',
  'amazon web services': 'aws.amazon.com',
  docker: 'docker.com',
  git: 'git-scm.com',
  github: 'github.com',
  gitlab: 'gitlab.com',
  'google cloud platform': 'cloud.google.com',
  'google cloud': 'cloud.google.com',
  gcp: 'cloud.google.com',
  'github copilot': 'github.com',
  copilot: 'github.com',
  'claude code': 'anthropic.com',
  claude: 'anthropic.com',
  'vs code': 'code.visualstudio.com',
  vscode: 'code.visualstudio.com',
  'visual studio code': 'code.visualstudio.com',
  'jetbrains ide': 'jetbrains.com',
  jetbrains: 'jetbrains.com',
  opencode: 'opencode.ai',
  linux: 'kernel.org',
  macos: 'apple.com',
  'mac os': 'apple.com',
  windows: 'microsoft.com',
  python: 'python.org',
  rust: 'rust-lang.org',
  go: 'go.dev',
  golang: 'go.dev',
  redis: 'redis.io',
  graphql: 'graphql.org',
  vite: 'vite.dev',
  netlify: 'netlify.com',
  vercel: 'vercel.com',
  cloudflare: 'cloudflare.com',
};

function sanitizeDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
  if (!cleaned || /\s/.test(cleaned) || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function resolveTechDomain(techName: string, domainOverride?: string): string | null {
  if (domainOverride && domainOverride.trim()) {
    return sanitizeDomain(domainOverride);
  }
  const normalized = techName.trim().toLowerCase();
  if (!normalized) return null;
  return TECH_DOMAIN_MAP[normalized] ?? null;
}

export function buildLogoDevUrl(domain: string, token: string): string {
  const cleanDomain = domain.trim().toLowerCase();
  const cleanToken = token.trim();
  return `https://img.logo.dev/${encodeURIComponent(cleanDomain)}?token=${encodeURIComponent(cleanToken)}&format=webp&size=128&fallback=404`;
}

export interface FetchAndUploadTechLogoOptions {
  name: string;
  token: string;
  domainOverride?: string;
  fetchFn?: typeof fetch;
  storageClient?: Pick<typeof supabase, 'storage'>;
}

export async function fetchAndUploadTechLogo({
  name,
  token,
  domainOverride,
  fetchFn = fetch,
  storageClient = supabase,
}: FetchAndUploadTechLogoOptions): Promise<string | null> {
  const domain = resolveTechDomain(name, domainOverride);
  if (!domain) return null;

  const url = buildLogoDevUrl(domain, token);
  const response = await fetchFn(url);
  if (!response.ok) {
    return null;
  }

  const blob = await response.blob();
  const slug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tech';
  const filePath = `tech-stack/${slug}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;

  const { error } = await storageClient.storage
    .from('portfolio-assets')
    .upload(filePath, blob, { contentType: blob.type || 'image/webp', upsert: true });

  if (error) {
    throw new Error(error.message);
  }

  const {
    data: { publicUrl },
  } = storageClient.storage.from('portfolio-assets').getPublicUrl(filePath);

  return publicUrl;
}
