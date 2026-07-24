/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neu: {
          bg: '#EBF0F6',          // Bright ceramic cool clay background
          text: '#1E293B',        // Deep slate charcoal text
          muted: '#64748B',       // Muted slate text
          accent: '#6366F1',      // Vibrant indigo accent
          'accent-hover': '#4F46E5',
          teal: '#0D9488',       // Crisp teal
          rose: '#E11D48',       // Rose warning
          amber: '#D97706'       // Amber trigger
        }
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'sans-serif']
      },
      boxShadow: {
        // Ultra-Soft Dual RGBA Shadows matching target image physics
        'neu-extruded': '10px 10px 22px rgba(166,180,200,0.55), -10px -10px 22px rgba(255,255,255,0.85)',
        'neu-extruded-hover': '14px 14px 28px rgba(166,180,200,0.65), -14px -14px 28px rgba(255,255,255,0.95)',
        'neu-extruded-sm': '6px 6px 14px rgba(166,180,200,0.5), -6px -6px 14px rgba(255,255,255,0.85)',
        'neu-inset': 'inset 6px 6px 12px rgba(166,180,200,0.55), inset -6px -6px 12px rgba(255,255,255,0.85)',
        'neu-inset-deep': 'inset 10px 10px 20px rgba(166,180,200,0.65), inset -10px -10px 20px rgba(255,255,255,0.9)',
        'neu-inset-sm': 'inset 3px 3px 6px rgba(166,180,200,0.5), inset -3px -3px 6px rgba(255,255,255,0.85)',
        'neu-pill-glow': '0 10px 24px -4px rgba(99,102,241,0.45), -6px -6px 14px rgba(255,255,255,0.7)',
        'neu-accent-inset': 'inset 4px 4px 8px rgba(0,0,0,0.2), inset -4px -4px 8px rgba(255,255,255,0.25)'
      },
      borderRadius: {
        'neu-card': '32px'
      }
    },
  },
  plugins: [],
}
