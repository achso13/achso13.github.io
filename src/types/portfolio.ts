export type PageId = 'home' | 'about' | 'experience' | 'projects' | 'contact';

export type ArchitectureLayerId = 'frontend' | 'backend' | 'database' | 'devops';

export interface KpiMetric {
  label: string;
  value: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  role: string;
  headline: string;
  subheadline: string;
  bio: string;
  location: string;
  availability: string;
  email: string;
  phoneDisplay: string;
  whatsappUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  avatarUrl: string;
  logoUrl: string;
  contactEndpoint: string;
  metrics: KpiMetric[];
}

export interface SkillLayer {
  id: ArchitectureLayerId;
  index: string;
  label: string;
  shortLabel: string;
  summary: string;
  roleNote: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  scope: string;
  summary: string;
  tools: string[];
  highlights: string[];
  isCurrent?: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  badge: string;
  note: string;
  tools?: string[];
}

export type ProjectCategory = 'enterprise' | 'government' | 'webapp';

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  role: string;
  statusLabel: string;
  summary: string;
  architectureLayer: ArchitectureLayerId;
  techStack: string[];
  highlights: string[];
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
}
