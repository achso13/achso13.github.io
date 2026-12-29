import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { MonolithCanvasProps } from '../components/three/MonolithCanvas';

vi.mock('../components/three/MonolithCanvas', () => ({
  default: ({
    activePage,
    activeLayer,
    activeExperienceIndex,
    activeProject,
    forceExplode,
    autoRotate,
    onSelectLayer,
    onSelectExperience,
    onCycleProject,
  }: MonolithCanvasProps) => (
    <div
      data-testid="mock-monolith-canvas"
      data-active-page={activePage}
      data-active-layer={activeLayer}
      data-active-exp={activeExperienceIndex}
      data-active-project={activeProject.id}
      data-force-explode={String(forceExplode)}
      data-auto-rotate={String(autoRotate)}
    >
      <button type="button" onClick={() => onSelectLayer('database')}>
        Mock 3D Blade DB
      </button>
      <button type="button" onClick={() => onSelectExperience(1)}>
        Mock 3D Rack 2
      </button>
      <button type="button" onClick={() => onCycleProject()}>
        Mock 3D Cycle Project
      </button>
    </div>
  ),
}));

import App from '../App';

describe('Portfolio v4.2 1-Screen Spatial HD App', () => {
  it('renders single h1 on Home and navigates across all 5 pages via menu and keyboard keys 1-5', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Achmad Solehuddin');
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'home');

    await user.click(document.getElementById('nav-tab-about')!);
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'about');

    await user.keyboard('3');
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'experience');

    await user.keyboard('4');
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'projects');

    await user.keyboard('5');
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'contact');

    await user.keyboard('1');
    expect(screen.getByTestId('mock-monolith-canvas')).toHaveAttribute('data-active-page', 'home');
  });

  it('toggles Explode and Spin (Auto-Rotate) 3D inspection controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    const canvas = screen.getByTestId('mock-monolith-canvas');
    expect(canvas).toHaveAttribute('data-force-explode', 'false');
    expect(canvas).toHaveAttribute('data-auto-rotate', 'false');

    await user.click(document.getElementById('toggle-explode-btn')!);
    expect(canvas).toHaveAttribute('data-force-explode', 'true');

    await user.click(document.getElementById('toggle-autorotate-btn')!);
    expect(canvas).toHaveAttribute('data-auto-rotate', 'true');
  });

  it('syncs stack blades bidirectionally between 3D monolith and About view', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mock 3D Blade DB' }));
    const canvas = screen.getByTestId('mock-monolith-canvas');
    expect(canvas).toHaveAttribute('data-active-page', 'about');
    expect(canvas).toHaveAttribute('data-active-layer', 'database');
    expect(document.getElementById('about-active-layer-title')).toHaveTextContent('Database');

    await user.click(document.getElementById('about-layer-frontend')!);
    expect(canvas).toHaveAttribute('data-active-layer', 'frontend');
    expect(document.getElementById('about-active-layer-title')).toHaveTextContent('Frontend');
  });

  it('syncs experience rack cartridges and toggles between Work and Education', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Mock 3D Rack 2' }));
    const canvas = screen.getByTestId('mock-monolith-canvas');
    expect(canvas).toHaveAttribute('data-active-page', 'experience');
    expect(canvas).toHaveAttribute('data-active-exp', '1');
    expect(document.getElementById('exp-active-role')).toHaveTextContent('Fullstack Developer');

    await user.click(document.getElementById('exp-select-dpd-ri')!);
    expect(canvas).toHaveAttribute('data-active-exp', '2');
    expect(document.getElementById('exp-active-role')).toHaveTextContent('Web Developer Intern');

    await user.click(document.getElementById('exp-mode-edu')!);
    expect(screen.getByText(/Universitas Pembangunan Nasional Veteran Jakarta/i)).toBeInTheDocument();
  });

  it('filters projects, cycles cartridges, and syncs active project to 3D live slab', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(document.getElementById('nav-tab-projects')!);
    const canvas = screen.getByTestId('mock-monolith-canvas');
    expect(document.getElementById('project-counter')).toHaveTextContent('01 / 08');
    expect(canvas).toHaveAttribute('data-active-project', 'esdm-migas');

    await user.click(document.getElementById('filter-enterprise')!);
    expect(document.getElementById('project-counter')).toHaveTextContent('01 / 02');

    await user.click(document.getElementById('filter-government')!);
    expect(document.getElementById('project-counter')).toHaveTextContent('01 / 02');

    await user.click(document.getElementById('filter-webapp')!);
    expect(document.getElementById('project-counter')).toHaveTextContent('01 / 04');
    expect(canvas).toHaveAttribute('data-active-project', 'nihonnote');
    expect(document.getElementById('active-project-live')).toHaveAttribute(
      'href',
      'https://japanese-learning-gold.vercel.app',
    );

    await user.click(document.getElementById('project-next')!);
    expect(canvas).toHaveAttribute('data-active-project', 'school-portal-cms');
    expect(document.getElementById('project-counter')).toHaveTextContent('02 / 04');

    await user.click(screen.getByRole('button', { name: 'Mock 3D Cycle Project' }));
    expect(canvas).toHaveAttribute('data-active-project', 'berkabar');
  });

  it('shows direct contact links and validates empty message form submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(document.getElementById('nav-tab-contact')!);
    expect(screen.getByText('achmadsolehuddin230@gmail.com')).toBeInTheDocument();

    await user.click(document.getElementById('contact-tab-form')!);
    await user.click(document.getElementById('contact-submit')!);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please fill in your name, email, and message.',
    );
  });
});
