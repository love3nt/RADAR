/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Existing cyber palette (kept for legacy screens/components)
                cyber: {
                    dark: "#0a0a0f",
                    gray: "#1a1a24",
                    blue: "#00f0ff",
                    purple: "#bd00ff",
                    red: "#ff003c",
                    green: "#0aff0a"
                },

                // RADAR brand palette (matched to logo concept)
                radar: {
                    950: "#070A10",
                    900: "#0B0F17",
                    850: "#0E1320",
                    800: "#121827",
                    750: "#151D2D",
                    700: "#1B2333",
                },
                brand: {
                    amber: "#FF7A1A",
                    orange: "#FF8C2B",
                    gold: "#FFA94D",
                    alert: "#FF3B30",
                }
            },
            fontFamily: {
                // Brand headings: techno / futuristic (Orbitron / Exo 2), body: Inter
                brand: ["Orbitron", '"Exo 2"', "system-ui", "sans-serif"],
                sans: ["Inter", "system-ui", "sans-serif"],
                mono: ['"JetBrains Mono"', '"Courier New"', "monospace"],
            },
            boxShadow: {
                "glow-orange": "0 0 25px rgba(255, 140, 43, 0.35)",
                "glow-orange-lg": "0 0 45px rgba(255, 140, 43, 0.28)",
                "glow-red": "0 0 22px rgba(255, 59, 48, 0.35)",
                "soft-depth": "0 10px 30px rgba(0, 0, 0, 0.45)",
            },
            keyframes: {
                "fade-in-up": {
                    "0%": { opacity: 0, transform: "translateY(10px)" },
                    "100%": { opacity: 1, transform: "translateY(0)" },
                },
                "node-pulse": {
                    "0%, 100%": { opacity: 0.65, transform: "scale(1)" },
                    "50%": { opacity: 1, transform: "scale(1.12)" },
                },
                "sheen": {
                    "0%": { transform: "translateX(-60%)" },
                    "100%": { transform: "translateX(160%)" },
                },
                "underline": {
                    "0%": { transform: "scaleX(0)" },
                    "100%": { transform: "scaleX(1)" },
                },
            },
            animation: {
                "fade-in-up": "fade-in-up 500ms ease-out both",
                "node-pulse": "node-pulse 1600ms ease-in-out infinite",
                "sheen": "sheen 1600ms ease-in-out infinite",
                "underline": "underline 200ms ease-out both",
            }
        },
    },
    plugins: [],
}
