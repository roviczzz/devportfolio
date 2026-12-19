export interface Experience {
  id: string;
  title: string;
  company: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface TechStackItem {
  id: string;
  name: string;
  category: string | null;
  icon_url: string | null;
  created_at: string;
}

export interface TechCategory {
  id: string;
  name: string;
  sort_order: number;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string | null;
  date_issued: string | null;
  url: string | null;
  image_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface Resume {
  id: string;
  url: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  subtitle: string | null;
  icon: string;
  sort_order: number;
  created_at: string;
}

export interface About {
  id: string;
  content: string;
  avatar_url?: string | null;
  location?: string | null;
  short_description?: string | null;
  page_title?: string | null;
  updated_at: string;
}

export interface FocalPosition {
  x: number;
  y: number;
}

export type FocalPositionMap = Record<string, FocalPosition>;

export interface Widget {
  id: string;
  name: string;
  type: string;
  config: Record<string, unknown>;
  is_enabled: boolean;
  sort_order: number;
  created_at: string;
}

export interface CoverPosition {
  x: number;
  y: number;
  zoom?: number;
}

export interface Project {
  id: string;
  title: string;
  role: string;
  desc: string;
  fullDesc: string;
  tags: string[];
  images: string[];
  cover_position?: CoverPosition | null;
  websiteUrl?: string;
  sourceUrl?: string;
  sort_order: number;
  created_at: string;
}

export type Theme = 'dark' | 'light';

export interface ThemePalette {
  fieldInk: string;
  fieldBackground: string;
}

export interface TransitionOrigin {
  x: number;
  y: number;
}

export interface ThemeTransitionOptions {
  origin?: TransitionOrigin;
  duration?: number;
  easing?: string;
}

export interface PortfolioData {
  about: About | null;
  experiences: Experience[];
  tech_stack: TechStackItem[];
  tech_categories: TechCategory[];
  certificates: Certificate[];
  projects: Project[];
  widgets: Widget[];
  social_links: SocialLink[];
  resume_url: string;
}
