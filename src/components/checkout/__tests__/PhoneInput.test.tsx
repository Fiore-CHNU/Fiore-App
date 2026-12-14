import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { PhoneInput } from '../PhoneInput';

describe('PhoneInput component (US-4.1 / EAN-374)', () => {
  it('TC-MASK-01: formats raw +380XXXXXXXXX into +380 (XX) XXX-XX-XX mask', () => {
    render(<PhoneInput value="+380971234567" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('+380 (97) 123-45-67');
  });

  it('TC-MASK-02: displays +380 prefix when value is empty or +380', () => {
    render(<PhoneInput value="+380" onChange={vi.fn()} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('+380 ');
  });

  it('TC-MASK-03: normalizes local 097... input to E.164 +38097... on change', () => {
    const onChange = vi.fn();
    render(<PhoneInput value="+380" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '0971234567' } });
    expect(onChange).toHaveBeenCalledWith('+380971234567');
  });

  it('TC-MASK-04: shows valid checkmark indicator when 9 digits are entered', () => {
    render(<PhoneInput value="+380501112233" onChange={vi.fn()} />);
    expect(screen.getByTitle('Номер коректний')).toBeInTheDocument();
  });

  it('TC-MASK-05: hides valid checkmark indicator when number is incomplete', () => {
    render(<PhoneInput value="+38050111" onChange={vi.fn()} />);
    expect(screen.queryByTitle('Номер коректний')).not.toBeInTheDocument();
  });

  it('TC-MASK-06: sets aria-invalid="true" when hasError is passed', () => {
    render(<PhoneInput value="+38050" onChange={vi.fn()} hasError />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });
});
