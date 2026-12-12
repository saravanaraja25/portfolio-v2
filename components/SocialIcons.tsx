const ICONS: Record<string, React.ReactNode> = {
  github: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};
const LABELS: Record<string, string> = { github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' };

export default function SocialIcons({ links, small }: { links: Record<string, string | null>; small?: boolean }) {
  return (
    <div className={small ? 'socials socials-sm' : 'socials'}>
      {Object.entries(links)
        .filter(([k, v]) => v && ICONS[k])
        .map(([k, v]) => (
          <a key={k} className="icon-btn" href={v!} target="_blank" rel="noopener" aria-label={LABELS[k]}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {ICONS[k]}
            </svg>
          </a>
        ))}
    </div>
  );
}
