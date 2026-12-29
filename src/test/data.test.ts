import { describe, expect, it } from 'vitest';
import profile from '../data/profile.json';
import skills from '../data/skills.json';
import experience from '../data/experience.json';
import education from '../data/education.json';
import projects from '../data/projects.json';

describe('Portfolio modular JSON data', () => {
  it('contains updated CV contact info and asset paths in profile.json', () => {
    expect(profile.email).toBe('achmadsolehuddin230@gmail.com');
    expect(profile.whatsappUrl).toBe('https://wa.me/6285156879802');
    expect(profile.linkedinUrl).toBe('https://linkedin.com/in/achso13');
    expect(profile.cvUrl).toBe('/doc/CV_Achmad_Solehuddin.pdf');
    expect(profile.metrics.length).toBeGreaterThanOrEqual(3);
  });

  it('covers all 4 3D architecture layers in skills.json', () => {
    const ids = skills.map((layer) => layer.id);
    expect(ids).toEqual(['frontend', 'backend', 'database', 'devops']);
    for (const layer of skills) {
      expect(layer.items.length).toBeGreaterThan(0);
    }
  });

  it('includes all 3 work roles and 2 education entries from CV', () => {
    expect(experience).toHaveLength(3);
    expect(experience.map((e) => e.id)).toEqual(['abhimantra', 'empore', 'dpd-ri']);
    expect(education).toHaveLength(2);
    expect(education[0].badge).toContain('3.95');
    expect(education[1].institution).toContain('Alterra Academy');
  });

  it('includes all 8 curated showcase projects with valid optional URLs', () => {
    expect(projects).toHaveLength(8);
    const ids = projects.map((p) => p.id);
    expect(ids).toContain('esdm-migas');
    expect(ids).toContain('saas-hris');
    expect(ids).toContain('nihonnote');
    expect(ids).toContain('school-portal-cms');
    expect(ids).toContain('sijedik-dpd');
    expect(ids).toContain('jdih-dpd');
    expect(ids).toContain('berkabar');
    expect(ids).toContain('vaccine-booking');

    for (const project of projects) {
      expect(project.techStack.length).toBeGreaterThan(0);
      expect(project.highlights.length).toBeGreaterThanOrEqual(3);
      if (project.liveUrl) {
        expect(() => new URL(project.liveUrl!)).not.toThrow();
      }
      if (project.repoUrl) {
        expect(() => new URL(project.repoUrl!)).not.toThrow();
      }
    }
  });
});
