import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ArchitectureLayerId } from '../types/portfolio';

vi.mock('../components/three/SystemCoreCanvas', () => ({
  default: ({
    activeLayer,
    onSelectLayer,
  }: {
    activeLayer: ArchitectureLayerId;
    onSelectLayer: (layer: ArchitectureLayerId) => void;
  }) => (
    <div data-testid="mock-3d-canvas" data-active-layer={activeLayer}>
      <button type="button" onClick={() => onSelectLayer('database')}>
        Mock Select DB
      </button>
    </div>
  ),
}));

import App from '../App';

describe('Portfolio v4.0 App interactions', () => {
  it('renders a single h1 and syncs architecture layers across 3D, HUD, and explorer', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Achmad Solehuddin');
    expect(screen.getByTestId('mock-3d-canvas')).toHaveAttribute('data-active-layer', 'backend');

    await user.click(screen.getByRole('button', { name: 'Mock Select DB' }));
    expect(screen.getByTestId('mock-3d-canvas')).toHaveAttribute('data-active-layer', 'database');
    expect(document.getElementById('hero-hud-layer-label')).toHaveTextContent('03 / DATABASE');
    expect(document.getElementById('arch-active-title')).toHaveTextContent('Database');

    await user.click(document.getElementById('arch-tab-frontend')!);
    expect(screen.getByTestId('mock-3d-canvas')).toHaveAttribute('data-active-layer', 'frontend');
    expect(document.getElementById('hero-hud-layer-label')).toHaveTextContent('01 / FRONTEND');
  });

  it('opens and closes the experience detail modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(document.getElementById('exp-card-empore')!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('PT Empore Hezer Tama')).toBeInTheDocument();
    expect(within(dialog).getByText(/Odoo 14 modules/i)).toBeInTheDocument();

    await user.click(document.getElementById('exp-modal-close')!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('filters showcase projects by category and opens project case study modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.querySelectorAll('[id^="project-card-"]')).toHaveLength(8);

    await user.click(document.getElementById('filter-enterprise')!);
    expect(document.querySelectorAll('[id^="project-card-"]')).toHaveLength(2);

    await user.click(document.getElementById('filter-government')!);
    expect(document.querySelectorAll('[id^="project-card-"]')).toHaveLength(2);

    await user.click(document.getElementById('filter-webapp')!);
    expect(document.querySelectorAll('[id^="project-card-"]')).toHaveLength(4);

    await user.click(document.getElementById('inspect-project-nihonnote')!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('NihonNote')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /Visit Live Site/i })).toHaveAttribute(
      'href',
      'https://japanese-learning-gold.vercel.app',
    );
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens contact modal and validates empty submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(document.getElementById('contact-open-modal')!);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Contact Me')).toBeInTheDocument();

    await user.click(document.getElementById('contact-submit')!);
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      'Please fill in your name, email, and message.',
    );

    await user.click(document.getElementById('contact-modal-close')!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
