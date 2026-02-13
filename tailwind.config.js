/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: {
                    900: '#0f172a', // Fondo principal
                    800: '#1e293b', // Tarjetas
                    700: '#334155', // Bordes
                },
                brand: {
                    green: '#10b981', // Ganancias
                    red: '#ef4444',   // Gastos
                    blue: '#3b82f6',  // Info
                }
            }
        },
    },
    plugins: [],
}