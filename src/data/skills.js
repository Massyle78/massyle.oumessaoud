/**
 * "Core Stack" configuration.
 *
 * The Core Stack is generated at build time from every tech tag in index.html:
 *   - project cards:     <ul class="project-card__stack"><li>…</li></ul>
 *   - experience items:  <ul class="timeline__stack"><li>…</li></ul>
 *
 * When you add a project or job, just tag it. If a tag isn't known yet, the
 * build fails and tells you which one: add it to a domain below (or to
 * NOT_SKILLS if it isn't a technology).
 */

/** Domains in display order; each list sets which skills belong to it and their order. */
export const DOMAINS = {
  'Machine Learning': [
    'PyTorch',
    'Scikit-learn',
    'Pandas / Polars',
    'NumPy',
    'SciPy',
    'Matplotlib / Seaborn / Plotly',
    'PyMC',
    'MLflow',
    'Torchaudio / SpeechBrain',
    'Computer Vision',
  ],
  'Generative AI': [
    'Gemini',
    'Vertex AI / Model Garden',
    'vLLM',
    'RAG',
    'LangChain',
    'MCP',
    'Hugging Face',
    'Prompt Engineering',
    'OpenClaw',
  ],
  'Cloud & Infrastructure': ['GCP', 'Kubernetes / GKE', 'Terraform', 'Docker', 'Networking', 'CI/CD'],
  'Data Engineering': ['BigQuery', 'Snowflake', 'Spark', 'Airflow', 'PostgreSQL', 'SQL / NoSQL'],
  Development: ['Python', 'R', 'C/C++', 'Linux', 'Git', 'FastAPI', 'Streamlit', 'Signal Processing', 'MATLAB', 'Ansys'],
};

/** Skills to show even though no project or job on the page is tagged with them yet. */
export const ALWAYS_SHOW = [
  'PyMC',
  'MLflow',
  'Matplotlib / Seaborn / Plotly',
  'Computer Vision',
  'MCP',
  'Hugging Face',
  'Prompt Engineering',
  'OpenClaw',
  'R',
  'C/C++',
  'Linux',
  'Git',
];

/** Tag spellings that should be merged into one Core Stack entry: tag -> entry. */
export const ALIASES = {
  Pandas: 'Pandas / Polars',
  GKE: 'Kubernetes / GKE',
  Kubernetes: 'Kubernetes / GKE',
  'Vertex AI': 'Vertex AI / Model Garden',
  'Model Garden': 'Vertex AI / Model Garden',
  'BigQuery ML': 'BigQuery',
  SQL: 'SQL / NoSQL',
  Torchaudio: 'Torchaudio / SpeechBrain',
  SpeechBrain: 'Torchaudio / SpeechBrain',
  'RF / SDR': 'Signal Processing',
};

/** Tags used on cards that describe the work, not a technology: never listed in the Core Stack. */
export const NOT_SKILLS = ['Mobile', 'Accessibility', 'UX / Pictograms', 'Co-design', 'Satellite APIs'];
