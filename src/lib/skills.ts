// Skill groups for the Work page filter, derived from each entry's stack tags and kind.
// A project can sit in several groups. Add a tag here when a new stack item appears.
export const SKILLS = [
  { id: 'sql', label: 'SQL & databases', tags: ['SQL', 'SQLite', 'PostgreSQL', 'Firebase'] },
  { id: 'stats', label: 'Statistics & forecasting', tags: ['statsmodels', 'Forecasting', 'PCA', 'Analysis of Competing Hypotheses'], kinds: ['Assessment', 'Survey', 'Forecast'] },
  { id: 'ml', label: 'ML & AI', tags: ['scikit-learn', 'k-means', 'LangGraph', 'Ollama', 'Gemini API', 'RAG', 'DeepEval', 'Voice Cloning'], kinds: ['Segmentation'] },
  { id: 'viz', label: 'Dashboards & maps', tags: ['Dashboard', 'Leaflet', 'Chart.js', 'matplotlib', 'Streamlit', 'Geospatial', 'GIS', 'OpenStreetMap'] },
  { id: 'eng', label: 'Engineering', tags: ['Docker', 'FastAPI', 'Flask', 'React', 'TypeScript', 'pytest', 'Amazon SES', 'OOP'] },
  { id: 'signal', label: 'Signal processing', tags: ['Signal processing', 'NumPy'] },
] as const;

export type SkillId = (typeof SKILLS)[number]['id'];

/** Space-separated skill ids for a stack and optional kind, for a data-skills attribute. */
export function skillsOf(stack: readonly string[], kind?: string): string {
  const has = new Set(stack);
  return SKILLS.filter((s) => s.tags.some((t) => has.has(t)) || (kind && 'kinds' in s && (s.kinds as readonly string[]).includes(kind)))
    .map((s) => s.id).join(' ');
}
