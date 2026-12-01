import type { Meta, StoryObj } from "@storybook/vue3-vite";

import ButtonDropdown from "./ButtonDropdown.vue";

const items = [{ label: "Duplicate" }, { label: "Rename" }, { label: "Archive", disabled: true }, { label: "Delete" }];

const meta = {
  title: "Components/Button dropdown",
  component: ButtonDropdown,
  args: { label: "Actions", items },
  render: args => ({
    components: { ButtonDropdown },
    setup: () => ({ args }),
    template: `<div style="min-height: 200px"><ButtonDropdown v-bind="args" /></div>`,
  }),
} satisfies Meta<typeof ButtonDropdown>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const SecondaryOpen: Story = { args: { variant: "secondary", defaultOpen: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ShortMenu: Story = { args: { defaultOpen: true, items: [{ label: "Only option" }] } };
