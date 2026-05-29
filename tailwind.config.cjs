module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0f172a', // high contrast navy
        accent: '#0ea5a4'
      },
      spacing: {
        touch: '3rem' // large touch spacing for components
      },
      fontWeight: {
        regular: 400,
        strong: 600
      }
    }
  },
  plugins: []
}
