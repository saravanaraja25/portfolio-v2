import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

const font = (weight: 500 | 700) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-${weight}-normal.woff`));

// Shared social card: navy, grid, yellow disc with the illustration.
export async function ogImage({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  const [bold, medium, avatar] = await Promise.all([
    font(700),
    font(500),
    readFile(join(process.cwd(), 'public/images/site/og-avatar.png')),
  ]);
  const avatarSrc = `data:image/png;base64,${avatar.toString('base64')}`;
  const long = title.length > 28;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#0c1330',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          fontFamily: 'Space Grotesk',
          color: '#f2f4ff',
          padding: 64,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 700 }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '8px 18px',
              fontSize: 28,
              fontWeight: 700,
              color: '#000',
              background: '#ffd23f',
              border: '4px solid #000',
              borderRadius: 14,
              boxShadow: '6px 6px 0 #000',
              transform: 'rotate(-2deg)',
            }}
          >
            {kicker}
          </div>
          <div style={{ display: 'flex', marginTop: 36, fontSize: long ? 72 : 104, fontWeight: 700, lineHeight: 0.95, letterSpacing: -3 }}>
            {title}
          </div>
          {sub ? <div style={{ display: 'flex', marginTop: 28, fontSize: 32, fontWeight: 500, color: '#b8c0e6', lineHeight: 1.3 }}>{sub}</div> : null}
          <div style={{ display: 'flex', marginTop: 'auto', fontSize: 28, fontWeight: 700, color: '#7f9cff' }}>saravanaraja.in</div>
        </div>
        <div style={{ display: 'flex', position: 'relative', width: 400, alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              position: 'absolute',
              width: 360,
              height: 360,
              borderRadius: 999,
              background: '#ffd23f',
              border: '6px solid #000',
              boxShadow: '12px 12px 0 #3b6cff',
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarSrc} width={380} height={380} style={{ position: 'relative', objectFit: 'contain', marginTop: -40 }} alt="" />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Space Grotesk', data: bold, weight: 700, style: 'normal' },
        { name: 'Space Grotesk', data: medium, weight: 500, style: 'normal' },
      ],
    },
  );
}
