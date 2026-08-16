import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0E14',
        card: '#151A23',
        'card-border': '#232A36',
        field: '#1B212B',
        text: {
          DEFAULT: '#E6E8EC',
          muted: '#8B93A1',
        },
        'team-blue': '#4A7DBF',
        'team-red': '#C0564B',
        error: '#E05252',
        tier: {
          iron: '#6B6B6B',
          bronze: '#8C5A3C',
          silver: '#9AA4B0',
          gold: '#D4A017',
          platinum: '#3FBFA8',
          emerald: '#35A853',
          diamond: '#5B8FD4',
          master: '#A855C7',
          grandmaster: '#C0392B',
          challenger: '#E8C547',
          unranked: '#5A6270',
        },
      },
      borderRadius: {
        card: '12px',
        field: '8px',
      },
      width: {
        'input-row': '700px',
        'team-card': '460px',
        'compare-area': '160px',
        'result-container': '1128px',
        'overlay-card': '420px',
      },
      maxWidth: {
        page: '1440px',
      },
      height: {
        'input-row': '80px',
      },
      spacing: {
        18: '4.5rem',
      },
      fontFamily: {
        sans: ['Pretendard', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
