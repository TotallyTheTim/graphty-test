import "../src/styles/theme.css";

import { definePreview } from "@storybook/vue3-vite";

const themes = ["light", "ocean", "dark", "high-contrast", "midnight", "dark-high-contrast"] as const;

export default definePreview({
  initialGlobals: { theme: "light" },
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        dynamicTitle: true,
        items: themes.map(value => ({ value, title: value })),
      },
    },
  },
  decorators: [
    (story, context) => {
      const theme = typeof context.globals.theme === "string" ? context.globals.theme : "light";
      document.documentElement.setAttribute("data-theme", theme);
      return story();
    },
  ],
  parameters: {
    chromatic: {
      modes: Object.fromEntries(themes.map(theme => [theme, { theme }])),
    },
  },
  addons: [],
});
