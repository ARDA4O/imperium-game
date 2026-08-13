import { StrictMode } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { scenarios } from '../data/scenarios';

function renderApp() {
  return render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

// Helper: from HQ, open a scenario by its envelope title, pick a choice, confirm,
// reveal history, and return to HQ.
async function playScenario(
  user: ReturnType<typeof userEvent.setup>,
  envelopeTitle: string,
  choiceId: 'A' | 'B' | 'C',
) {
  const card = screen.getByRole('button', {
    name: new RegExp(envelopeTitle.slice(0, 20)),
  });
  await user.click(card);

  // Confirm must be disabled before a choice is picked.
  const confirmBtn = screen.getByRole('button', { name: 'Шешімді бекіту' });
  expect(confirmBtn).toBeDisabled();

  // No history image on the problem screen (spoiler guard).
  expect(
    document.querySelector('img[src*="-history.webp"]'),
  ).toBeNull();

  const idx = { A: 0, B: 1, C: 2 }[choiceId];
  const radios = screen.getAllByRole('radio');
  await user.click(radios[idx]);
  expect(confirmBtn).toBeEnabled();
  await user.click(confirmBtn);

  // Consequence: reveal banner present, still no history image yet.
  const banner = await screen.findByRole('button', {
    name: /Тарихи оқиғаны ашу/,
  });
  expect(document.querySelector('img[src*="-history.webp"]')).toBeNull();

  await user.click(banner);

  // History modal open, history image now present.
  const dialog = await screen.findByRole('dialog');
  expect(
    within(dialog).getByText('Шынайы тарих'),
  ).toBeInTheDocument();
  expect(document.querySelector('img[src*="-history.webp"]')).not.toBeNull();

  // Return to HQ via the modal button.
  const back = within(dialog).getByRole('button', { name: /Штабқа оралу/ });
  await user.click(back);
}

describe('IMPERIUM full flow', () => {
  it('welcome → enter → HQ shows 6 letters and locked final', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(screen.getByText('Құрметті билеушім')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));

    // 6 scenario cards + final
    for (const s of scenarios) {
      expect(
        screen.getByRole('button', { name: new RegExp(s.envelopeTitle.slice(0, 15)) }),
      ).toBeInTheDocument();
    }
    // Final is locked/disabled
    const final = screen.getByRole('button', { name: /Қорытынды хат №07 құлыптаулы/ });
    expect(final).toBeDisabled();
    expect(screen.getByText('0/6 мәселе шешілді')).toBeInTheDocument();
  });

  it('completing one scenario marks it solved and updates progress', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));

    await playScenario(user, 'Өзін Құдайдың ұлы деп жариялаған уағызшы', 'C');

    // Back at HQ, progress 1/6 and card shows Шешілді.
    expect(screen.getByText('1/6 мәселе шешілді')).toBeInTheDocument();
    const card = screen.getByRole('button', { name: /шешілді/i });
    expect(within(card).getByText('Шешілді')).toBeInTheDocument();
  });

  it('persists progress across a remount (simulated reload)', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));
    await playScenario(user, 'Өзін Құдайдың ұлы деп жариялаған уағызшы', 'A');
    expect(screen.getByText('1/6 мәселе шешілді')).toBeInTheDocument();

    unmount();
    cleanup();

    // Remount: should land on HQ with progress intact (no welcome screen).
    renderApp();
    expect(screen.queryByText('Құрметті билеушім')).toBeNull();
    expect(screen.getByText('1/6 мәселе шешілді')).toBeInTheDocument();
  });

  it('a completed scenario reopens in review mode with the choice locked', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));
    await playScenario(user, 'Қарапайым халық билікті талап етуде', 'C');

    // Reopen the completed letter.
    await user.click(screen.getByRole('button', { name: /Қарапайым халық билікті талап етуде/ }));
    // It shows the consequence (review), not the choices + confirm.
    expect(screen.queryByRole('button', { name: 'Шешімді бекіту' })).toBeNull();
    expect(screen.getByText('Шешім қабылданды')).toBeInTheDocument();
    expect(screen.getByText(/шолу режимі/)).toBeInTheDocument();
  });

  it('final unlocks only after all six, then produces a report with a profile and path', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));

    const picks: Array<['A' | 'B' | 'C']> = [];
    void picks;
    const plan: Array<{ title: string; c: 'A' | 'B' | 'C' }> = [
      { title: 'Өзін Құдайдың ұлы деп жариялаған уағызшы', c: 'C' },
      { title: 'Аймақ басшыларын қалай бақылайсың?', c: 'C' },
      { title: 'Қарапайым халық билікті талап етуде', c: 'C' },
      { title: 'Жеңілген сауда бәсекелесі қайта күшеюде', c: 'C' },
      { title: 'Жорықтан оралған азаматтар жерсіз қалды', c: 'B' },
      { title: 'Халық сүйетін қолбасшы билікті иеленуде', c: 'C' },
    ];
    for (const p of plan) {
      await playScenario(user, p.title, p.c);
    }

    expect(screen.getByText('6/6 мәселе шешілді')).toBeInTheDocument();

    // Final now enabled.
    const final = screen.getByRole('button', { name: /Қорытынды хат №07\. Империяның болашағы\. Ашуға дайын/ });
    expect(final).toBeEnabled();
    await user.click(final);

    // Final letter → pick B → confirm.
    const finalConfirm = screen.getByRole('button', { name: 'Шешімді бекіту' });
    expect(finalConfirm).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: /Билікті заңдар мен өкілдер/ }));
    await user.click(finalConfirm);

    // Report screen.
    expect(await screen.findByText('Империя профилі')).toBeInTheDocument();
    expect(screen.getByText('Теңгерімді республика')).toBeInTheDocument();
    expect(screen.getByText('Шешім жолы')).toBeInTheDocument();
    // Path has 6 rows (match badges present)
    const badges = screen.getAllByText(/тарихи жолмен сәйкес|балама жол/);
    expect(badges.length).toBe(6);
  });

  it('reset requires confirmation and clears progress', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /Штабқа кіру/ }));
    // Complete all six quickly to reach report.
    const plan: Array<{ title: string; c: 'A' | 'B' | 'C' }> = [
      { title: 'Өзін Құдайдың ұлы деп жариялаған уағызшы', c: 'A' },
      { title: 'Аймақ басшыларын қалай бақылайсың?', c: 'A' },
      { title: 'Қарапайым халық билікті талап етуде', c: 'B' },
      { title: 'Жеңілген сауда бәсекелесі қайта күшеюде', c: 'A' },
      { title: 'Жорықтан оралған азаматтар жерсіз қалды', c: 'A' },
      { title: 'Халық сүйетін қолбасшы билікті иеленуде', c: 'B' },
    ];
    for (const p of plan) await playScenario(user, p.title, p.c);
    await user.click(screen.getByRole('button', { name: /Ашуға дайын/ }));
    await user.click(screen.getByRole('radio', { name: /Билікті орталыққа жинау/ }));
    await user.click(screen.getByRole('button', { name: 'Шешімді бекіту' }));

    // Trigger replay → dialog appears, cancel keeps state.
    await user.click(await screen.findByRole('button', { name: /Қайта ойнау/ }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Бас тарту' }));
    expect(screen.getByText('Империя профилі')).toBeInTheDocument();

    // Trigger again → confirm → back to welcome, storage cleared.
    await user.click(screen.getByRole('button', { name: /Қайта ойнау/ }));
    const dialog2 = await screen.findByRole('alertdialog');
    await user.click(within(dialog2).getByRole('button', { name: 'Иә, өшіру' }));
    expect(await screen.findByText('Құрметті билеушім')).toBeInTheDocument();
    expect(localStorage.getItem('imperium-game-v1')).toContain('"hasEntered":false');
  });
});
