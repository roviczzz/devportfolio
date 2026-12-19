import { supabase } from './supabase';
import type {
  About,
  Certificate,
  Experience,
  PortfolioData,
  Project,
  SocialLink,
  TechCategory,
  TechStackItem,
  Widget,
} from './types';

export const PORTFOLIO_CACHE_KEY = 'devportfolio:portfolio-data:v1';
const DEFAULT_PORTFOLIO_API_URL =
  'https://devportfolio-contributions.rovic-rodriguez.workers.dev/portfolio';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizePortfolioData(raw: unknown): PortfolioData | null {
  if (!isRecord(raw)) return null;

  return {
    about: isRecord(raw.about) ? (raw.about as unknown as About) : null,
    experiences: Array.isArray(raw.experiences) ? (raw.experiences as Experience[]) : [],
    tech_stack: Array.isArray(raw.tech_stack) ? (raw.tech_stack as TechStackItem[]) : [],
    tech_categories: Array.isArray(raw.tech_categories)
      ? (raw.tech_categories as TechCategory[])
      : [],
    certificates: Array.isArray(raw.certificates) ? (raw.certificates as Certificate[]) : [],
    projects: Array.isArray(raw.projects) ? (raw.projects as Project[]) : [],
    widgets: Array.isArray(raw.widgets) ? (raw.widgets as Widget[]) : [],
    social_links: Array.isArray(raw.social_links) ? (raw.social_links as SocialLink[]) : [],
    resume_url: typeof raw.resume_url === 'string' ? raw.resume_url : '',
  };
}

export function readCachedPortfolio(): PortfolioData | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(PORTFOLIO_CACHE_KEY);
    if (!raw) return null;
    return normalizePortfolioData(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeCachedPortfolio(data: PortfolioData): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-browsing errors.
  }
}

async function fetchFromWorker(apiUrl: string): Promise<PortfolioData | null> {
  try {
    const response = await fetch(apiUrl, { method: 'GET' });
    if (!response.ok) return null;
    const json: unknown = await response.json();
    return normalizePortfolioData(json);
  } catch {
    return null;
  }
}

async function fetchFromSupabaseRpc(): Promise<PortfolioData | null> {
  try {
    const { data, error } = await supabase.rpc('get_portfolio_data');
    if (error || !data) return null;
    return normalizePortfolioData(data);
  } catch {
    return null;
  }
}

async function fetchFromSupabaseTables(): Promise<PortfolioData> {
  const [
    aboutRes,
    experiencesRes,
    techStackRes,
    techCategoriesRes,
    certificatesRes,
    projectsRes,
    widgetsRes,
    socialLinksRes,
    resumeRes,
  ] = await Promise.all([
    supabase.from('about').select('*').limit(1),
    supabase.from('experiences').select('*').order('start_date', { ascending: false }),
    supabase.from('tech_stack').select('*').order('name'),
    supabase.from('tech_categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('certificates').select('*').order('date_issued', { ascending: false }),
    supabase.from('projects').select('*').order('sort_order', { ascending: true }),
    supabase.from('widgets').select('*').eq('is_enabled', true).order('sort_order'),
    supabase.from('social_links').select('*').order('sort_order'),
    supabase.from('resume').select('url').limit(1).maybeSingle(),
  ]);

  return {
    about: aboutRes.data && aboutRes.data.length > 0 ? (aboutRes.data[0] as About) : null,
    experiences: (experiencesRes.data as Experience[]) ?? [],
    tech_stack: (techStackRes.data as TechStackItem[]) ?? [],
    tech_categories: (techCategoriesRes.data as TechCategory[]) ?? [],
    certificates: (certificatesRes.data as Certificate[]) ?? [],
    projects: (projectsRes.data as Project[]) ?? [],
    widgets: (widgetsRes.data as Widget[]) ?? [],
    social_links: (socialLinksRes.data as SocialLink[]) ?? [],
    resume_url: resumeRes.data?.url ?? '',
  };
}

export async function fetchPortfolioData(
  apiUrl: string = import.meta.env.VITE_PORTFOLIO_API_URL || DEFAULT_PORTFOLIO_API_URL
): Promise<PortfolioData> {
  const data =
    (await fetchFromWorker(apiUrl)) ??
    (await fetchFromSupabaseRpc()) ??
    (await fetchFromSupabaseTables());

  writeCachedPortfolio(data);
  return data;
}
