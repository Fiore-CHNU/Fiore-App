import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { CARD_LIMIT, GreetingCardSection } from '../GreetingCardSection';

describe('GreetingCardSection component (US-4.4 / EAN-389)', () => {
  it('TC-GIFT-01: hides textarea when withCard is false', () => {
    render(
      <GreetingCardSection
        withCard={false}
        onWithCardChange={vi.fn()}
        cardMessage=""
        onCardMessageChange={vi.fn()}
      />
    );
    expect(screen.queryByPlaceholderText(/Напишіть ваші щирі побажання/i)).not.toBeInTheDocument();
  });

  it('TC-GIFT-02: calls onWithCardChange(true) when toggle box is clicked', () => {
    const onWithCardChange = vi.fn();
    render(
      <GreetingCardSection
        withCard={false}
        onWithCardChange={onWithCardChange}
        cardMessage=""
        onCardMessageChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText(/Додати безкоштовну листівку/i));
    expect(onWithCardChange).toHaveBeenCalledWith(true);
  });

  it('TC-GIFT-03: renders live character counter 0/250 when card is enabled', () => {
    render(
      <GreetingCardSection
        withCard
        onWithCardChange={vi.fn()}
        cardMessage=""
        onCardMessageChange={vi.fn()}
      />
    );
    expect(screen.getByText(`0/${CARD_LIMIT}`)).toBeInTheDocument();
  });

  it('TC-GIFT-04 (BR-02): truncates message at 250 characters and displays limit warning', () => {
    const onMessageChange = vi.fn();
    const maxText = 'А'.repeat(CARD_LIMIT);
    render(
      <GreetingCardSection
        withCard
        onWithCardChange={vi.fn()}
        cardMessage={maxText}
        onCardMessageChange={onMessageChange}
      />
    );
    expect(screen.getByText(`${CARD_LIMIT}/${CARD_LIMIT}`)).toBeInTheDocument();
    expect(screen.getByText(/\(ліміт\)/)).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Б'.repeat(300) } });
    expect(onMessageChange).toHaveBeenCalledWith('Б'.repeat(CARD_LIMIT));
  });

  it('TC-GIFT-05: applies quick wish template text on chip click', () => {
    const onMessageChange = vi.fn();
    render(
      <GreetingCardSection
        withCard
        onWithCardChange={vi.fn()}
        cardMessage=""
        onCardMessageChange={onMessageChange}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /З днем народження/i }));
    expect(onMessageChange).toHaveBeenCalledWith(expect.stringContaining('З днем народження!'));
  });

  it('TC-GIFT-06: toggles live card preview mockup showing entered text', () => {
    render(
      <GreetingCardSection
        withCard
        onWithCardChange={vi.fn()}
        cardMessage="Зі святом весни!"
        onCardMessageChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Як це виглядатиме в листівці/i }));
    expect(screen.getByText('Fiore Atelier')).toBeInTheDocument();
    expect(screen.getByText('«Зі святом весни!»')).toBeInTheDocument();
  });
});
