import { useEffect, useRef, useState } from 'react';
import profileData from './data/profile.json';
import skillsData from './data/skills.json';
import experienceData from './data/experience.json';
import educationData from './data/education.json';
import projectsData from './data/projects.json';
import type {
  ArchitectureLayerId,
  EducationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
  SkillLayer,
} from './types/portfolio';
import SystemCoreCanvas from './components/three/SystemCoreCanvas';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HeroSection from './components/sections/HeroSection';
import ArchitectureSection from './components/sections/ArchitectureSection';
import ExperienceSection from './components/sections/ExperienceSection';
import ProjectsSection from './components/sections/ProjectsSection';
import ContactSection from './components/sections/ContactSection';
import ExperienceModal from './components/modals/ExperienceModal';
import ProjectModal from './components/modals/ProjectModal';
import ContactModal from './components/modals/ContactModal';

const profile = profileData as ProfileData;
const skills = skillsData as SkillLayer[];
const experiences = experienceData as ExperienceItem[];
const education = educationData as EducationItem[];
const projects = projectsData as ProjectItem[];

export default function App() {
  const [activeLayer, setActiveLayer] = useState<ArchitectureLayerId>('backend');
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current = scrollable > 0 ? window.scrollY / scrollable : 0;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-obsidian text-white">
      <SystemCoreCanvas
        activeLayer={activeLayer}
        onSelectLayer={setActiveLayer}
        scrollProgressRef={scrollProgressRef}
      />

      <Navbar profile={profile} onOpenContact={() => setIsContactOpen(true)} />

      <main className="pointer-events-none relative z-10">
        <HeroSection
          profile={profile}
          layers={skills}
          activeLayer={activeLayer}
          onSelectLayer={setActiveLayer}
        />
        <ArchitectureSection
          profile={profile}
          layers={skills}
          activeLayer={activeLayer}
          onSelectLayer={setActiveLayer}
        />
        <ExperienceSection
          experiences={experiences}
          education={education}
          onInspectExperience={setSelectedExperience}
        />
        <ProjectsSection
          projects={projects}
          onInspectProject={setSelectedProject}
        />
        <ContactSection
          profile={profile}
          onOpenContact={() => setIsContactOpen(true)}
        />
      </main>

      <Footer profile={profile} />

      <ExperienceModal
        experience={selectedExperience}
        onClose={() => setSelectedExperience(null)}
      />
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <ContactModal
        open={isContactOpen}
        profile={profile}
        onClose={() => setIsContactOpen(false)}
      />
    </div>
  );
}
