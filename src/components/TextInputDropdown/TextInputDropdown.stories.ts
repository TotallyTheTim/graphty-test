import type { Meta, StoryObj } from "@storybook/vue3-vite";

import TextInputDropdown from "./TextInputDropdown.vue";

const meta = {
  title: "Components/Text input dropdown",
  component: TextInputDropdown,
  args: {
    label: "Country",
    placeholder: "Start typing",
    options: ["Belgium", "Denmark", "Germany", "Netherlands", "Norway"],
  },
  render: args => ({
    components: { TextInputDropdown },
    setup: () => ({ args }),
    template: `<div style="min-height: 240px"><TextInputDropdown v-bind="args" /></div>`,
  }),
} satisfies Meta<typeof TextInputDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const Filtered: Story = { args: { defaultOpen: true, modelValue: "n" } };
export const NoMatches: Story = { args: { defaultOpen: true, modelValue: "zzz" } };
export const Selected: Story = { args: { modelValue: "Norway" } };
export const Disabled: Story = { args: { disabled: true, modelValue: "Belgium" } };
