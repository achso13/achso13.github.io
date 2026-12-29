import { useCallback, useEffect, useMemo, useState } from 'react';
import profileData from './data/profile.json';
import skillsData from './data/skills.json';
import experienceData from './data/experience.json';
import educationData from './data/education.json';
import projectsData from './data/projects.json';
import type {
  ArchitectureLayerId,
  EducationItem,
  ExperienceItem,
  PageId,
  ProfileData,
  ProjectItem,
  SkillLayer,
} from './types/portfolio';
import MonolithCanvas from './components/three/MonolithCanvas';
import TopNav from './components/layout/TopNav';
import MobileBottomNav from './components/layout/MobileBottomNav';
import HomeView from './components/views/HomeView';
import AboutView from './components/views/AboutView';
import ExperienceView from './components/views/ExperienceView';
import ProjectsView, { type ProjectFilterValue } from './components/views/ProjectsView';
import ContactView from './components/views/ContactView';

const profile = profileData as ProfileData;
const skills = skillsData as SkillLayer[];
const experiences = experienceData as ExperienceItem[];
const education = educationData as EducationItem[];
const projects = projectsData as ProjectItem[];

const PAGE_ORDER: PageId[] = ['home', 'about', 'experience', 'projects', 'contact'];

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [activeLayer, setActiveLayer] = useState<ArchitectureLayerId>('backend');
  const [activeExpIndex, setActiveExpIndex] = useState(0);
  const [projectFilter, setProjectFilter] = useState<ProjectFilterValue>('all');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [projectSwapKey, setProjectSwapKey] = useState(0);
  const [hasUserOrbited, setHasUserOrbited] = useState(false);
  const [cameraResetToken, setCameraResetToken] = useState(0);

  const filteredProjects = useMemo(
    () =>
      projectFilter === 'all'
        ? projects
        : projects.filter((project) => project.category === projectFilter),
    [projectFilter],
  );

  const safeProjectIndex = Math.min(activeProjectIndex, filteredProjects.length - 1);
  const activeProject = filteredProjects[safeProjectIndex] ?? projects[0];

  const handleFilterChange = useCallback((nextFilter: ProjectFilterValue) => {
    setProjectFilter(nextFilter);
    setActiveProjectIndex(0);
    setProjectSwapKey((k) => k + 1);
  }, []);

  const handleSelectProjectIndex = useCallback((index: number) => {
    setActiveProjectIndex(index);
    setProjectSwapKey((k) => k + 1);
  }, []);

  const handlePrevProject = useCallback(() => {
    setActiveProjectIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);
    setProjectSwapKey((k) => k + 1);
  }, [filteredProjects.length]);

  const handleNextProject = useCallback(() => {
    setActiveProjectIndex((prev) => (prev + 1) % filteredProjects.length);
    setProjectSwapKey((k) => k + 1);
  }, [filteredProjects.length]);

  const handle3DSelectLayer = useCallback((layer: ArchitectureLayerId) => {
    setActiveLayer(layer);
    setActivePage('about');
  }, []);

  const handle3DSelectExperience = useCallback((index: number) => {
    setActiveExpIndex(index);
    setActivePage('experience');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (e.key >= '1' && e.key <= '5') {
        const page = PAGE_ORDER[Number(e.key) - 1];
        if (page) setActivePage(page);
        return;
      }

      if (activePage === 'projects') {
        if (e.key === 'ArrowRight') handleNextProject();
        if (e.key === 'ArrowLeft') handlePrevProject();
      } else if (activePage === 'experience') {
        if (e.key === 'ArrowRight') {
          setActiveExpIndex((prev) => (prev + 1) % experiences.length);
        }
        if (e.key === 'ArrowLeft') {
          setActiveExpIndex((prev) => (prev - 1 + experiences.length) % experiences.length);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, handleNextProject, handlePrevProject]);

  return (
    <div className="flex h-dvh w-screen flex-col overflow-hidden bg-[#141414] text-white">
      <TopNav
        profile={profile}
        activePage={activePage}
        onNavigate={setActivePage}
        showResetView={hasUserOrbited}
        onResetView={() => setCameraResetToken((t) => t + 1)}
      />

      {/* Main 1-Screen Stage: Single mounted 3D Canvas across mobile & desktop */}
      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="relative h-[42%] w-full shrink-0 border-b border-white/10 lg:absolute lg:inset-0 lg:h-full lg:border-b-0">
          <MonolithCanvas
            activePage={activePage}
            activeLayer={activeLayer}
            activeExperienceIndex={activeExpIndex}
            activeProject={activeProject}
            projectSwapKey={projectSwapKey}
            resetToken={cameraResetToken}
            onSelectLayer={handle3DSelectLayer}
            onSelectExperience={handle3DSelectExperience}
            onCycleProject={handleNextProject}
            onUserOrbitChange={setHasUserOrbited}
          />
        </div>

        {/* Left editorial veil only on desktop so the right ~54% stays completely unobstructed 3D */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:absolute lg:inset-y-0 lg:left-0 lg:block lg:w-[54%] lg:bg-gradient-to-r lg:from-[#141414] lg:via-[#141414]/90 lg:to-transparent"
        />

        {/* Editorial Content Panel */}
        <section
          aria-label={`${activePage} view`}
          className="panel-scroll relative z-10 min-h-0 flex-1 overflow-y-auto bg-[#141414] px-5 py-5 lg:w-[46%] lg:max-w-[580px] lg:flex-none lg:bg-transparent lg:px-10 lg:py-8"
        >
          {activePage === 'home' && (
            <HomeView
              profile={profile}
              onExploreProjects={() => setActivePage('projects')}
            />
          )}
          {activePage === 'about' && (
            <AboutView
              profile={profile}
              layers={skills}
              activeLayer={activeLayer}
              onSelectLayer={setActiveLayer}
            />
          )}
          {activePage === 'experience' && (
            <ExperienceView
              experiences={experiences}
              education={education}
              activeIndex={activeExpIndex}
              onSelectIndex={setActiveExpIndex}
            />
          )}
          {activePage === 'projects' && (
            <ProjectsView
              allProjects={projects}
              filteredProjects={filteredProjects}
              filter={projectFilter}
              activeIndex={safeProjectIndex}
              onFilterChange={handleFilterChange}
              onSelectIndex={handleSelectProjectIndex}
              onPrev={handlePrevProject}
              onNext={handleNextProject}
            />
          )}
          {activePage === 'contact' && <ContactView profile={profile} />}
        </section>
      </main>

      <MobileBottomNav activePage={activePage} onNavigate={setActivePage} />
    </div>
  );
}
