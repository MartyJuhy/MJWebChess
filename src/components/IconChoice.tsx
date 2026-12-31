import type { JSX } from 'react';

interface Props<T extends string | number> {
  legend: string;
  options: { value: T; label: string; note?: string; icon: JSX.Element }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

/** Skupina přepínačů zobrazených jako dlaždice s ikonkou. */
export function IconChoice<T extends string | number>({ legend, options, value, onChange, disabled }: Props<T>) {
  return (
    <fieldset className="choices" disabled={disabled}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className="choice">
          <input type="radio" name={legend} checked={option.value === value} onChange={() => onChange(option.value)} />
          {option.icon}
          <span>{option.label}</span>
          {option.note && <small>{option.note}</small>}
        </label>
      ))}
    </fieldset>
  );
}
