/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Canonical Semantic Tokens */
        background: "var(--background)",
        foreground: "var(--foreground)",
        surface: "var(--surface)",
        "surface-secondary": "var(--surface-secondary)",
        "surface-elevated": "var(--surface-elevated)",
        "surface-hover": "var(--surface-hover)",

        primary: "var(--primary)",
        "primary-hover": "var(--primary-hover)",
        "primary-foreground": "var(--primary-foreground)",
        "primary-soft": "var(--primary-soft)",
        "primary-ink": "var(--primary-ink)",
        "primary-border": "var(--primary-border)",

        secondary: "var(--secondary)",
        "secondary-foreground": "var(--secondary-foreground)",
        "secondary-soft": "var(--secondary-soft)",
        "secondary-ink": "var(--secondary-ink)",
        "secondary-border": "var(--secondary-border)",

        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",

        success: "var(--success)",
        "success-text": "var(--success-text)",
        "success-soft": "var(--success-soft)",
        "success-border": "var(--success-border)",

        warning: "var(--warning)",
        "warning-text": "var(--warning-text)",
        "warning-soft": "var(--warning-soft)",
        "warning-border": "var(--warning-border)",

        danger: "var(--danger)",
        "danger-text": "var(--danger-text)",
        "danger-soft": "var(--danger-soft)",
        "danger-border": "var(--danger-border)",

        info: "var(--info)",
        "info-text": "var(--info-text)",
        "info-soft": "var(--info-soft)",
        "info-border": "var(--info-border)",

        /* Backward-Compatible Utility Aliases */
        bg: "var(--bg)",
        "surface-alt": "var(--surface-alt)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "border-strong": "var(--border-strong)",
        accent: "var(--accent)",
        "semantic-green": "var(--semantic-green)",
        "semantic-amber": "var(--semantic-amber)",
        "semantic-red": "var(--semantic-red)",
        "semantic-info": "var(--semantic-info)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontWeight: {
        normal: "400",
        emphasis: "450",
        medium: "500",
        card: "550",
        semibold: "600",
        heading: "650",
        bold: "700",
      },
      fontSize: {
        /* Landing Scale */
        "display-lg": ["3.5rem", { lineHeight: "1.06", letterSpacing: "-0.035em", fontWeight: "650" }],
        "display-sm": ["2.5rem", { lineHeight: "1.08", letterSpacing: "-0.03em", fontWeight: "650" }],
        "heading-section": ["2rem", { lineHeight: "1.18", letterSpacing: "-0.025em", fontWeight: "600" }],
        "body-lead": ["1.0625rem", { lineHeight: "1.6", letterSpacing: "-0.005em", fontWeight: "400" }],

        /* Application & Dashboard Scale */
        "heading-xl": ["1.625rem", { lineHeight: "1.24", letterSpacing: "-0.022em", fontWeight: "650" }],
        "heading-lg": ["1.125rem", { lineHeight: "1.32", letterSpacing: "-0.015em", fontWeight: "600" }],
        "heading-md": ["0.9375rem", { lineHeight: "1.38", letterSpacing: "-0.01em", fontWeight: "550" }],
        "heading-sm": ["0.875rem", { lineHeight: "1.4", letterSpacing: "-0.006em", fontWeight: "550" }],
        "body-md": ["0.875rem", { lineHeight: "1.6", letterSpacing: "0em", fontWeight: "400" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.55", letterSpacing: "0em", fontWeight: "400" }],
        "body-xs": ["0.75rem", { lineHeight: "1.45", letterSpacing: "0em", fontWeight: "400" }],
        caption: ["0.75rem", { lineHeight: "1.45", letterSpacing: "0em", fontWeight: "400" }],
        label: ["0.6875rem", { lineHeight: "1.3", letterSpacing: "0.015em", fontWeight: "500" }],

        /* Technical Monospace Scale */
        "mono-code": ["0.8125rem", { lineHeight: "1.55", letterSpacing: "0em", fontWeight: "400" }],
        "mono-id": ["0.75rem", { lineHeight: "1.4", letterSpacing: "-0.005em", fontWeight: "500" }],
        "mono-sm": ["0.75rem", { lineHeight: "1.45", letterSpacing: "0em", fontWeight: "400" }],
        "mono-meta": ["0.6875rem", { lineHeight: "1.35", letterSpacing: "0em", fontWeight: "400" }],
      },
      borderRadius: {
        DEFAULT: "6px",
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
      },
      spacing: {
        "sidebar-w": "240px",
        "topbar-h": "52px",
      },
      boxShadow: {
        card: "none",
        dropdown: "0 8px 24px -4px rgba(23, 28, 33, 0.08), 0 2px 6px -1px rgba(23, 28, 33, 0.04)",
        modal: "0 20px 44px -8px rgba(23, 28, 33, 0.14), 0 4px 12px -2px rgba(23, 28, 33, 0.06)",
      },
      transitionTimingFunction: {
        "ease-out-expo": "cubic-bezier(0.23, 1, 0.32, 1)",
        "ease-in-out-expo": "cubic-bezier(0.77, 0, 0.175, 1)",
      },
    },
  },
  plugins: [],
};
