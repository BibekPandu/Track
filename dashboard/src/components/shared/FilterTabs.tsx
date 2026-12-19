"use client";

export interface FilterTabOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface FilterTabsProps<T extends string = string> {
  label: string;
  options: readonly FilterTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

/**
 * Reusable pill-tab filter switch with generous padding and unmistakable contrast.
 * Inspired by doodle-dough's SegmentedControl and strictly themed to the Track pine & mint palette.
 */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: FilterTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex h-10 w-fit items-center gap-1 rounded-full border border-[#B5D1BC] bg-[#EBF5EE] p-1"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(opt.value)}
            className={`inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-[0.8125rem] whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-55 ${
              active
                ? "bg-[#235347] font-semibold text-[#DAF1DE] shadow-[0_2px_6px_rgba(5,31,32,0.16)]"
                : "font-medium text-[#163832] hover:bg-[#DAF1DE]/80 hover:text-[#051F20]"
            }`}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[0.6875rem] leading-none font-semibold tabular-nums ${
                  active
                    ? "bg-[#DAF1DE]/20 text-[#DAF1DE]"
                    : "bg-[#235347]/10 text-[#235347]"
                }`}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
