// Configurable thresholds for Voice, Eye Contact, and Blink Analytics
export const VOICE_CONFIG = {
  SPEAK_THRESHOLD: 0.015,       // volume amplitude RMS threshold for speaking detection
  IDEAL_WPM_MIN: 120,           // minimum target speaking speed
  IDEAL_WPM_MAX: 160,           // maximum target speaking speed
  SLOW_PACE_PENALTY: 1.5,       // penalty points per WPM below minimum
  FAST_PACE_PENALTY: 1.2,       // penalty points per WPM above maximum
  LONG_PAUSE_THRESHOLD: 2.0,    // pause duration threshold in seconds
  MAX_PAUSES_PER_30S: 1.0,      // target maximum long pauses per 30 seconds of speech
  FALLBACK_DEBOUNCE_MS: 1500,   // timeout to assume silence under fallback transcription mode
  WEIGHT_WPM: 0.4,              // communication score pacing weight
  WEIGHT_FILLER: 0.4,           // communication score filler words density weight
  WEIGHT_FLOW: 0.2              // communication score flow/pause behavior weight
};

export const EYE_CONFIG = {
  YAW_THRESHOLD: 15,            // yaw limit in degrees
  PITCH_THRESHOLD: 12,          // pitch limit in degrees
  HORIZ_GAZE_MIN: 0.42,         // minimum horizontal iris ratio
  HORIZ_GAZE_MAX: 0.58,         // maximum horizontal iris ratio
  VERT_GAZE_MIN: 0.38,          // minimum vertical iris ratio
  VERT_GAZE_MAX: 0.60,          // maximum vertical iris ratio
  SMOOTHING_WINDOW: 10          // frame window size for eye contact voting buffer
};

export const BLINK_CONFIG = {
  EAR_CLOSED_THRESHOLD: 0.20,   // Eye Aspect Ratio closed threshold
  EAR_OPEN_THRESHOLD: 0.24,     // Eye Aspect Ratio open threshold
  WARMUP_DURATION: 20           // warmup duration in seconds for stable blink rates
};

export const ATS_CONFIG = {
  WEIGHT_FORMAT: 0.20,
  WEIGHT_SECTIONS: 0.20,
  WEIGHT_KEYWORDS: 0.30,
  WEIGHT_EDUCATION: 0.15,
  WEIGHT_EXPERIENCE: 0.15
};

export const ROLE_SKILLS_MAP = {
  "Software Engineer": ["React", "Node.js", "SQL", "System Design", "Git", "Java"],
  "Backend Engineer": ["Node.js", "Express", "Python", "SQL", "MongoDB", "Docker", "Redis", "REST APIs"],
  "Frontend Developer": ["React", "HTML5", "CSS3", "JavaScript", "TypeScript", "TailwindCSS", "Redux"],
  "AI Engineer": ["Python", "TensorFlow", "PyTorch", "Scikit-Learn", "Pandas", "NLP", "Embeddings"],
  "ML Engineer": ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "MLOps", "SQL", "Pandas"],
  "Data Scientist": ["Python", "SQL", "R", "Pandas", "NumPy", "Tableau", "Statistics"],
  "DevOps Engineer": ["Docker", "Kubernetes", "AWS", "CI/CD", "Terraform", "Linux", "Jenkins"],
  "Cloud Engineer": ["AWS", "Azure", "GCP", "Cloud Security", "Terraform", "Serverless"],
  "Cyber Security Engineer": ["Network Security", "Cryptography", "Penetration Testing", "Linux", "OWASP"],
  "Product Manager": ["Agile", "Scrum", "Product Roadmap", "Jira", "Wireframing", "Market Research"]
};

