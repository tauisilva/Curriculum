import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import React, { useId } from "react";
import { inputClass, labelClass } from "./shared";

type FieldSize = "md" | "sm";

/* ---------------------------------------------------------------- */
/* Títulos e botões                                                  */
/* ---------------------------------------------------------------- */

export const SectionHeading: React.FC<{
  icon: React.ReactNode;
  title: string;
  action?: React.ReactNode;
}> = ({ icon, title, action }) => (
  <div className="flex justify-between items-center gap-2">
    <h3 className="text-xs font-bold text-violet-700 uppercase tracking-wider flex items-center gap-2">
      {icon} {title}
    </h3>
    {action}
  </div>
);

export const AddButton: React.FC<{
  onClick: () => void;
  children: React.ReactNode;
}> = ({ onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-1.5 text-xs bg-violet-100 hover:bg-violet-500 text-violet-700 hover:text-white px-3 py-1.5 rounded-lg border border-violet-200 font-medium transition-colors shrink-0"
  >
    <Plus className="w-3.5 h-3.5" /> {children}
  </button>
);

export const EmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div className="text-center p-6 border border-dashed border-violet-200 rounded-xl text-xs text-slate-500 bg-violet-50/20">
    {text}
  </div>
);

const iconBtn =
  "p-1.5 rounded-lg transition-colors text-slate-400 aria-disabled:opacity-30 aria-disabled:cursor-not-allowed";

/** Barra de ações de um item de lista: mover ↑↓, ocultar e excluir. */
export const ItemToolbar: React.FC<{
  index: number;
  count: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  itemLabel: string;
  hidden?: boolean;
  onToggleHidden?: () => void;
}> = ({
  index,
  count,
  onMove,
  onRemove,
  itemLabel,
  hidden,
  onToggleHidden,
}) => {
  const isFirst = index === 0;
  const isLast = index === count - 1;
  return (
    <div className="flex items-center gap-0.5 shrink-0">
      <button
        type="button"
        onClick={() => {
          if (!isFirst) onMove(-1);
        }}
        aria-disabled={isFirst}
        className={`${iconBtn} ${
          isFirst
            ? ""
            : "hover:text-violet-700 dark:hover:text-white hover:bg-violet-100 dark:hover:bg-slate-700"
        }`}
        title="Mover para cima"
        aria-label={`Mover ${itemLabel} para cima`}
      >
        <ArrowUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (!isLast) onMove(1);
        }}
        aria-disabled={isLast}
        className={`${iconBtn} ${
          isLast
            ? ""
            : "hover:text-violet-700 dark:hover:text-white hover:bg-violet-100 dark:hover:bg-slate-700"
        }`}
        title="Mover para baixo"
        aria-label={`Mover ${itemLabel} para baixo`}
      >
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
      {onToggleHidden && (
        <button
          type="button"
          onClick={onToggleHidden}
          className={`${iconBtn} hover:text-violet-700 dark:hover:text-white hover:bg-violet-100 dark:hover:bg-slate-700 ${
            hidden
              ? "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10"
              : ""
          }`}
          title={hidden ? "Mostrar no currículo" : "Ocultar do currículo"}
          aria-label={hidden ? `Mostrar ${itemLabel}` : `Ocultar ${itemLabel}`}
          aria-pressed={hidden}
        >
          {hidden ? (
            <EyeOff className="w-3.5 h-3.5" />
          ) : (
            <Eye className="w-3.5 h-3.5" />
          )}
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        className={`${iconBtn} hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10`}
        title="Excluir"
        aria-label={`Excluir ${itemLabel}`}
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

/* ---------------------------------------------------------------- */
/* Campos de formulário (label sempre associado ao controle)         */
/* ---------------------------------------------------------------- */

interface BaseFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  size?: FieldSize;
  className?: string;
  inputClassName?: string;
}

export const TextField: React.FC<
  BaseFieldProps & {
    type?: "text" | "email" | "url" | "tel";
    inputRef?: React.Ref<HTMLInputElement>;
  }
> = ({
  label,
  value,
  onChange,
  placeholder,
  size = "md",
  className,
  inputClassName,
  type = "text",
  inputRef,
}) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass[size]}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClassName ?? inputClass[size]}
        placeholder={placeholder}
      />
    </div>
  );
};

export const TextAreaField: React.FC<
  BaseFieldProps & {
    rows?: number;
    hideLabel?: boolean;
    textareaRef?: React.Ref<HTMLTextAreaElement>;
  }
> = ({
  label,
  value,
  onChange,
  placeholder,
  size = "md",
  className,
  inputClassName,
  rows = 3,
  hideLabel,
  textareaRef,
}) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : labelClass[size]}>
        {label}
      </label>
      <textarea
        ref={textareaRef}
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClassName ?? inputClass[size]} leading-relaxed`}
        placeholder={placeholder}
      />
    </div>
  );
};

/** Grupo de botões de escolha única, semanticamente agrupado com fieldset/legend. */
export function OptionGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
  gridClassName = "grid grid-cols-3 gap-2",
  compact,
}: Readonly<{
  legend: string;
  value: T;
  options: readonly { value: T; label: string; description?: string }[];
  onChange: (value: T) => void;
  gridClassName?: string;
  compact?: boolean;
}>) {
  return (
    <fieldset className="space-y-2">
      <legend
        className={
          compact
            ? labelClass.sm
            : "block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
        }
      >
        {legend}
      </legend>
      <div className={gridClassName}>
        {options.map((opt) => {
          const selected = value === opt.value;
          let sizeClass = "p-2 rounded-lg text-xs text-center";
          if (opt.description) sizeClass = "p-3 rounded-xl text-left";
          else if (compact)
            sizeClass = "py-1 rounded-md text-[11px] text-center";
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(opt.value)}
              className={`${sizeClass} border font-medium transition-all ${
                selected
                  ? "border-violet-400 dark:border-violet-500 bg-violet-100/80 dark:bg-violet-500/25 text-violet-900 dark:text-white shadow-xs"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:bg-violet-50/50 dark:hover:bg-slate-800 hover:border-violet-200 dark:hover:border-slate-600"
              }`}
            >
              {opt.description ? (
                <>
                  <span className="block text-xs font-bold text-slate-800 dark:text-white mb-0.5">
                    {opt.label}
                  </span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                    {opt.description}
                  </span>
                </>
              ) : (
                opt.label
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Linha com texto descritivo e switch acessível associado. */
export const ToggleRow: React.FC<{
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="cursor-pointer flex-1">
        <span className="text-xs font-semibold text-(--cv-text) block">
          {label}
        </span>
        {description && (
          <span className="text-[11px] text-(--cv-text-muted)">
            {description}
          </span>
        )}
      </label>
      <span className="relative inline-flex items-center shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <span className="w-9 h-5 rounded-full bg-slate-300 dark:bg-slate-700 peer-checked:bg-(--cv-accent) transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--cv-accent)" />
      </span>
    </div>
  );
};
