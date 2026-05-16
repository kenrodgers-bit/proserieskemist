export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0f766e',
        accent: '#f97316',
        surface: '#f8fafc',
        surfaceDark: '#0f172a'
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 118, 110, 0.12)'
      }
    }
  },
  plugins: []
};
