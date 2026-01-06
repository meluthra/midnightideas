module.exports = {
    purge: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
    darkMode: false, // or 'media' or 'class'
    theme: {
        extend: {
            colors: {
                cream: '#FDFBF7',
                'soft-gray': '#F5F5F5',
                pastel: {
                    pink: '#FCE7F3',
                    blue: '#E0F2FE',
                    green: '#DCFCE7',
                    purple: '#F3E8FF',
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            gridTemplateColumns: {
                'sidebar': '250px 1fr',
            }
        },
    },
    variants: {
        extend: {},
    },
    plugins: [],
}
