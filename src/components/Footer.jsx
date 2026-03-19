export default function Footer() {
  return (
    <footer style={{
      background: '#06060a',
      borderTop: '1px solid rgba(111,115,120,0.12)',
      padding: 'clamp(2.5rem, 6vw, 4rem) 5vw 3rem',
    }}>
      <div
        className="footer-grid"
        style={{ maxWidth: '1440px', margin: '0 auto' }}
      >
        {/* Brand */}
        <div>
          <div style={{
            fontFamily: "'Cinzel', serif",
            fontSize: '1.4rem',
            fontWeight: 600,
            letterSpacing: '0.2em',
            color: '#f2eee8',
            marginBottom: '1rem',
          }}>
            RYUJIN
          </div>
          <p style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontStyle: 'italic',
            fontSize: '0.9rem',
            color: '#6f7378',
            lineHeight: 1.8,
            maxWidth: '200px',
          }}>
            Handcrafted katana.<br />
            Forged in silence.<br />
            Born from fire.
          </p>
        </div>

        {/* Collection */}
        <div>
          <div style={labelStyle}>Collection</div>
          {['Kage No. 01', 'Ryujin Eclipse', 'Obsidian Edge', 'Crimson Oath', 'Moonline Steel'].map(item => (
            <div key={item} style={linkStyle}>{item}</div>
          ))}
        </div>

        {/* Company */}
        <div>
          <div style={labelStyle}>Company</div>
          {['About RYUJIN', 'The Forge', 'Craftsmanship', 'Journal', 'Contact'].map(item => (
            <div key={item} style={linkStyle}>{item}</div>
          ))}
        </div>

        {/* Archive & Legal */}
        <div>
          <div style={labelStyle}>Archive</div>
          {['Terms of Service', 'Privacy Policy', 'Shipping', 'Returns', 'Authentication'].map(item => (
            <div key={item} style={linkStyle}>{item}</div>
          ))}
          <div style={{ marginTop: '2rem' }}>
            <div style={labelStyle}>Follow</div>
            {['Instagram', 'Pinterest'].map(s => (
              <div key={s} style={linkStyle}>{s}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{
        borderTop: '1px solid rgba(111,115,120,0.1)',
        paddingTop: '2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
      }}>
        <p style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '0.65rem',
          letterSpacing: '0.15em',
          color: '#3a3a3a',
        }}>
          © 2026 RYUJIN. All rights reserved.
        </p>
        <p style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontStyle: 'italic',
          fontSize: '0.8rem',
          color: '#3a3a3a',
          letterSpacing: '0.06em',
        }}>
          not every blade belongs to every hand
        </p>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {['龍神', '刀', '鋼'].map(char => (
            <span key={char} style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '1rem',
              color: '#2a2a2a',
              letterSpacing: '0.1em',
            }}>{char}</span>
          ))}
        </div>
      </div>
    </footer>
  )
}

const labelStyle = {
  fontFamily: "'Outfit', sans-serif",
  fontSize: '0.62rem',
  letterSpacing: '0.22em',
  textTransform: 'uppercase',
  color: '#6f7378',
  marginBottom: '1.2rem',
}

const linkStyle = {
  fontFamily: "'Cormorant Garamond', serif",
  fontSize: '0.95rem',
  color: '#4a4a4a',
  marginBottom: '0.5rem',
  transition: 'color 0.3s ease',
  cursor: 'none',
}
