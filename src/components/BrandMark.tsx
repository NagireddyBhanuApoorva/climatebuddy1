import { Leaf, Mountain, Sprout, Sun, Trees, Waves } from 'lucide-react';

export function BrandMark({
  onClick,
  compact = false,
}: {
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-md cursor-pointer"
    >
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 shrink-0">
        <Leaf className="w-4.5 h-4.5" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-emerald-950 dark:text-emerald-50">
          ClimateBuddy
        </span>
      )}
    </button>
  );
}

export const PRESET_AVATARS = [
  { id: 'preset:leaf', label: 'Forest Leaf', Icon: Leaf },
  { id: 'preset:forest', label: 'Canopy Pines', Icon: Trees },
  { id: 'preset:sprout', label: 'New Sprout', Icon: Sprout },
  { id: 'preset:mountain', label: 'Alpine Ridge', Icon: Mountain },
  { id: 'preset:river', label: 'Clean River', Icon: Waves },
  { id: 'preset:sun', label: 'Solar Dawn', Icon: Sun },
] as const;

export function UserAvatar({
  avatarUrl,
  fullName,
  size = 'md',
}: {
  avatarUrl: string;
  fullName: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-xl' : 'w-10 h-10 text-sm';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  if (avatarUrl && avatarUrl.startsWith('data:image/')) {
    return (
      <img
        src={avatarUrl}
        alt={fullName}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-xl object-cover border border-emerald-200 dark:border-emerald-800 shrink-0`}
      />
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === avatarUrl);
  if (preset) {
    const PresetIcon = preset.Icon;
    return (
      <span
        className={`${sizeClass} rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 inline-flex items-center justify-center shrink-0`}
      >
        <PresetIcon className={iconSize} />
      </span>
    );
  }

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span
      className={`${sizeClass} rounded-xl bg-emerald-900 dark:bg-emerald-500 text-white dark:text-emerald-950 font-semibold inline-flex items-center justify-center shrink-0`}
    >
      {initials || 'CB'}
    </span>
  );
}
