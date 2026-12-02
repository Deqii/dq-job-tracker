import type { CSSProperties, ElementType, ReactNode } from 'react';

const TONE_BACKGROUNDS = {
  marker: 'var(--marker)',
  s1: 'var(--s1)',
  s2: 'var(--s2)',
  s3: 'var(--s3)',
  card: 'var(--card)',
} as const;

export type SectionHeadingTone = keyof typeof TONE_BACKGROUNDS;

export function SectionHeading({
  icon,
  tone = 'marker',
  children,
  style,
  as: Tag = 'h2',
}: {
  icon: ReactNode;
  tone?: SectionHeadingTone;
  children: ReactNode;
  style?: CSSProperties;
  as?: ElementType;
}) {
  const iconColor = tone === 'card' || tone === 'marker' ? 'var(--ink)' : '#fff';

  return (
    <Tag
      style={{
        margin: 0,
        fontFamily: 'var(--display)',
        fontWeight: 700,
        fontSize: '22px',
        letterSpacing: '-0.02em',
        lineHeight: 1.1,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: '0 0 auto',
          width: '30px',
          height: '30px',
          borderRadius: '9px',
          border: '2px solid var(--ink)',
          background: TONE_BACKGROUNDS[tone],
          color: iconColor,
        }}
      >
        {icon}
      </span>
      {children}
    </Tag>
  );
}
