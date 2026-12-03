import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Tier = Project['data']['tier'];

/** Published projects, ordered by tier then `order`. */
export async function getProjects(tier?: Tier): Promise<Project[]> {
  const rank: Record<Tier, number> = { flagship: 0, more: 1, archive: 2 };
  const all = await getCollection('projects', (p) => !p.data.draft && (!tier || p.data.tier === tier));
  return all.sort((a, b) => rank[a.data.tier] - rank[b.data.tier] || a.data.order - b.data.order);
}

/** Flagship and more-work projects the WorkChart counts as shipped. Experiments (PlaneTracker) are left out. */
export async function getShipped(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.data.tier !== 'archive' && p.data.kind !== 'Experiment');
}

export const caseStudyPath = (id: string) => `/projects/${id}.html`;
export const href = (p: Project) => caseStudyPath(p.id);
export const toneVar = (tone: Project['data']['tone']) => `var(--${tone})`;
