import { ImageResponse } from 'next/og'

export const SHARE_CARD_SIZE = { width: 1200, height: 630 }

// The image shown when a link is shared on WhatsApp, LinkedIn and similar apps.
export function renderShareCard({ label, headline, text }: { label: string; headline: string; text: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          backgroundImage:
            'linear-gradient(135deg, #153A56 0%, #205781 55%, #4F9DA6 100%)',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top row — brand + overline */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              backgroundColor: '#f79d35',
              color: '#153A56',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 4,
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            {label}
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 500,
              color: '#E0EBF5',
              marginTop: 18,
              maxWidth: 900,
              lineHeight: 1.3,
            }}
          >
            {text}
          </div>
        </div>

        {/* Bottom row — domain */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 999,
              backgroundColor: '#f79d35',
            }}
          />
          <div style={{ fontSize: 28, fontWeight: 600, color: '#FFFFFF' }}>
            temantumbuh.com
          </div>
        </div>
      </div>
    ),
    { ...SHARE_CARD_SIZE }
  )
}
