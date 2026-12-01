import type { Meta, StoryObj } from "@storybook/vue3-vite";

import TextInput from "./TextInput.vue";

const meta = {
  title: "Components/Text input",
  component: TextInput,
  args: { label: "Email", placeholder: "name@example.com" },
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { modelValue: "sam@example.com" } };
export const WithHint: Story = { args: { hint: "We never share your address" } };
export const WithError: Story = { args: { modelValue: "not-an-email", error: "Enter a valid email address" } };
export const Disabled: Story = { args: { disabled: true, modelValue: "locked@example.com" } };
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };
