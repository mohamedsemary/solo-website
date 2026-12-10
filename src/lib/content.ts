/**
 * Build-time content layer.
 * Reads PUBLISHED rows from Supabase (anon key, RLS-protected). If the env vars are
 * missing, falls back to src/data/fallback.json so the site builds without a database.
 */
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import fallback from '../data/fallback.json';
import type { Lang } from '../i18n/ui';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const anon = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
const supabase = url && anon ? createClient(url, anon, { auth: { persistSession: false } }) : null;

let warned = false;
function warnFallback(reason: string) {
  if (warned) return;
  warned = true;
  console.warn(`\n[content] Using local fallback data (${reason}).\n`);
}

// ---------- schemas ----------
const str = z.string().nullable().optional().transform((v) => v ?? '');
const strArr = z.array(z.string()).nullable().optional().transform((v) => v ?? []);
const order = z.number().nullable().optional().transform((v) => v ?? 0);

const Settings = z.object({
  company_name_ar: str, company_name_en: str, tagline_ar: str, tagline_en: str,
  address_ar: str, address_en: str, lat: z.number().nullable().optional(), lng: z.number().nullable().optional(),
  phone: str, whatsapp: str, email: str, hours_ar: str, hours_en: str, cr_number: str, vat_number: str,
  social_x: str, social_instagram: str, social_linkedin: str, social_snapchat: str, social_tiktok: str,
  og_image: str,
});
const Section = z.object({
  key: z.string(), sort_order: order, visible: z.boolean().default(true),
  title_ar: str, title_en: str, subtitle_ar: str, subtitle_en: str, body_ar: str, body_en: str,
  cta_label_ar: str, cta_label_en: str, cta_url: str,
});
const Seo = { meta_title_ar: str, meta_title_en: str, meta_description_ar: str, meta_description_en: str };
const Service = z.object({
  slug: z.string(), icon: str, sort_order: order,
  title_ar: str, title_en: str, short_ar: str, short_en: str, body_ar: str, body_en: str,
  features_ar: strArr, features_en: strArr, cover_image: str, ...Seo,
});
const Project = z.object({
  slug: z.string(), category: z.enum(['marketing', 'web', 'apps', 'branding']), sort_order: order,
  featured: z.boolean().nullable().optional().transform((v) => !!v), year: z.number().nullable().optional(),
  service_slugs: strArr, client_name_ar: str, client_name_en: str, summary_ar: str, summary_en: str,
  challenge_ar: str, challenge_en: str, solution_ar: str, solution_en: str, results_ar: str, results_en: str,
  key_result_ar: str, key_result_en: str, project_url: str, cover_image: str, client_logo: str, ...Seo,
});
const Stat = z.object({ sort_order: order, value: z.number(), suffix: str, label_ar: str, label_en: str });
const IconCard = z.object({ sort_order: order, icon: str, title_ar: str, title_en: str, body_ar: str, body_en: str });
const Testimonial = z.object({
  sort_order: order, name_ar: str, name_en: str, role_ar: str, role_en: str,
  company_ar: str, company_en: str, quote_ar: str, quote_en: str, avatar: str,
});
const Faq = z.object({ sort_order: order, page: str, question_ar: str, question_en: str, answer_ar: str, answer_en: str });
const PainPoint = z.object({ sort_order: order, icon: str, problem_ar: str, problem_en: str, solution_ar: str, solution_en: str });
const Industry = z.object({ sort_order: order, icon: str, name_ar: str, name_en: str });
const Step = z.object({ sort_order: order, step_no: z.number(), title_ar: str, title_en: str, body_ar: str, body_en: str });
const num = z.number().nullable().optional().transform((v) => v ?? null);
const Package = z.object({
  sort_order: order, highlighted: z.boolean().nullable().optional().transform((v) => !!v),
  billing: z.enum(['monthly', 'one_time']).nullable().optional().transform((v) => v ?? 'monthly'),
  price: num, old_price: num, price_yearly: num, offer_ends_at: str,
  name_ar: str, name_en: str, tagline_ar: str, tagline_en: str, badge_ar: str, badge_en: str,
  features_ar: strArr, features_en: strArr, gifts_ar: strArr, gifts_en: strArr,
  cta_label_ar: str, cta_label_en: str,
});
const Member = z.object({ sort_order: order, name_ar: str, name_en: str, role_ar: str, role_en: str, photo: str, linkedin: str });
const ClientLogo = z.object({ sort_order: order, name: z.string(), logo: str, url: str });
const PageSeo = z.object({ page_key: z.string(), noindex: z.boolean().nullable().optional(), og_image: str, ...Seo });

export type Settings = z.infer<typeof Settings>;
export type Section = z.infer<typeof Section>;
export type Service = z.infer<typeof Service>;
export type Project = z.infer<typeof Project>;
export type Stat = z.infer<typeof Stat>;
export type IconCard = z.infer<typeof IconCard>;
export type Testimonial = z.infer<typeof Testimonial>;
export type Faq = z.infer<typeof Faq>;
export type Industry = z.infer<typeof Industry>;
export type PainPoint = z.infer<typeof PainPoint>;
export type Step = z.infer<typeof Step>;
export type Package = z.infer<typeof Package>;
export type Member = z.infer<typeof Member>;
export type ClientLogo = z.infer<typeof ClientLogo>;
export type PageSeo = z.infer<typeof PageSeo>;

// ---------- loader ----------
type Table = keyof typeof fallback & string;
// During `astro build` each table is fetched once for the whole build.
// During `astro dev` the cache only lives a couple of seconds (enough to dedupe one page render),
// so edits made in the dashboard show up on the next page refresh.
const CACHE_TTL = import.meta.env.DEV ? 2000 : Infinity;
const cache = new Map<string, { at: number; data: Promise<unknown[]> }>();

function parseRows<T>(table: string, schema: z.ZodType<T>, rows: unknown[]): T[] {
  const out: T[] = [];
  for (const row of rows) {
    const r = schema.safeParse(row);
    if (r.success) out.push(r.data);
    else console.warn(`[content] Skipping invalid row in "${table}":`, r.error.issues.map((i) => i.path.join('.') + ' ' + i.message).join('; '));
  }
  return out;
}

async function load(table: Table, opts: { publishable?: boolean } = {}): Promise<unknown[]> {
  const publishable = opts.publishable ?? true;
  const hit = cache.get(table);
  if (!hit || Date.now() - hit.at > CACHE_TTL) {
    cache.set(table, { at: Date.now(), data: (async () => {
      if (supabase) {
        let q = supabase.from(table).select('*');
        if (publishable) q = q.eq('status', 'published').eq('visible', true).order('sort_order');
        const { data, error } = await q;
        if (!error && data) return data;
        warnFallback(`Supabase error on "${table}": ${error?.message}`);
      } else {
        warnFallback('PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY not set');
      }
      const raw = (fallback as Record<string, unknown>)[table];
      const rows = Array.isArray(raw) ? raw : raw ? [raw] : [];
      return publishable
        ? [...rows].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)).filter((r: any) => r.visible !== false)
        : rows;
    })() });
  }
  return cache.get(table)!.data;
}

export async function getSettings(): Promise<Settings> {
  const rows = parseRows('site_settings', Settings, await load('site_settings', { publishable: false }));
  return rows[0] ?? Settings.parse(fallback.site_settings);
}
export const getSections = async () => parseRows('sections', Section, await load('sections'));
export const getSection = async (key: string) => (await getSections()).find((s) => s.key === key);
export const getServices = async () => parseRows('services', Service, await load('services'));
export const getProjects = async () => parseRows('projects', Project, await load('projects'));
export const getStats = async () => parseRows('stats', Stat, await load('stats'));
export const getWhyUs = async () => parseRows('why_us', IconCard, await load('why_us'));
export const getValues = async () => parseRows('core_values', IconCard, await load('core_values'));
export const getTestimonials = async () => parseRows('testimonials', Testimonial, await load('testimonials'));
export const getFaqs = async (page = 'home') => parseRows('faqs', Faq, await load('faqs')).filter((f) => (f.page || 'home') === page);
export const getPainPoints = async () => parseRows('pain_points', PainPoint, await load('pain_points'));
export const getIndustries = async () => parseRows('industries', Industry, await load('industries'));
export const getProcessSteps = async () => parseRows('process_steps', Step, await load('process_steps'));
export const getPackages = async () => parseRows('packages', Package, await load('packages'));
export const getTeam = async () => parseRows('team_members', Member, await load('team_members'));
export const getClientLogos = async () => parseRows('client_logos', ClientLogo, await load('client_logos'));
export async function getPageSeo(key: string): Promise<PageSeo | undefined> {
  return parseRows('page_seo', PageSeo, await load('page_seo', { publishable: false })).find((p) => p.page_key === key);
}

/** Pick a bilingual field, falling back to Arabic when English is empty. */
export function pick<T extends Record<string, any>>(row: T | undefined, field: string, lang: Lang): any {
  if (!row) return '';
  const v = row[`${field}_${lang}`];
  const empty = v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0);
  return empty ? row[`${field}_ar`] ?? '' : v;
}

/** Escape text and turn *word* into a highlighted span. */
export function hl(text: string): string {
  const esc = (text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/\*([^*]+)\*/g, '<span class="hl">$1</span>');
}
/** Plain text version (for meta tags): strips the * markers. */
export const plain = (text: string) => (text || '').replace(/\*/g, '');
