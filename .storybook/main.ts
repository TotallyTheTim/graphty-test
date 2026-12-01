import { defineMain } from "@storybook/vue3-vite/node";

export default defineMain({
  stories: ["../src/**/*.stories.@(js|ts)"],
  addons: [],
  framework: { name: "@storybook/vue3-vite", options: {} },
});
