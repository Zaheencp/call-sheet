import React from 'react';

// === SECTION: 24-Hour Time Picker Component ===

interface TimePicker24Props {
  id?: string;
  label: string;
  value: string;
  onChange: (nextTime: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

export const TimePicker24: React.FC<TimePicker24Props> = ({
  id,
  label,
  value,
  onChange,
}) => {
  const [rawHour = '07', rawMinute = '00'] = value.split(':');
  const hour = HOURS.includes(rawHour) ? rawHour : '07';
  const minute = MINUTES.includes(rawMinute) ? rawMinute : '00';

  const handleHourChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${e.target.value}:${minute}`);
  };

  const handleMinuteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${hour}:${e.target.value}`);
  };

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id ? `${id}-hour` : undefined}
        className="text-[11px] font-semibold uppercase tracking-wider text-slate-600"
      >
        {label}
      </label>
      <div className="flex min-h-11 items-center border border-slate-300 bg-white px-2 focus-within:border-slate-950">
        <select
          id={id ? `${id}-hour` : undefined}
          aria-label={`${label} hour`}
          value={hour}
          onChange={handleHourChange}
          className="h-10 flex-1 cursor-pointer appearance-none bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-slate-950 focus:outline-none"
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <span className="px-0.5 font-mono text-sm font-bold text-slate-500" aria-hidden="true">
          :
        </span>
        <select
          id={id ? `${id}-minute` : undefined}
          aria-label={`${label} minute`}
          value={minute}
          onChange={handleMinuteChange}
          className="h-10 flex-1 cursor-pointer appearance-none bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-slate-950 focus:outline-none"
        >
          {MINUTES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
