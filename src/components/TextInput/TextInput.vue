<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    label: string;
    modelValue?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
  }>(),
  { modelValue: "", placeholder: "", hint: "", error: "", disabled: false, size: "md" },
);

const value = ref(props.modelValue);
</script>

<template>
  <label class="field" :class="[`field--${size}`, { 'field--error': error }]">
    <span class="field__label">{{ label }}</span>
    <input v-model="value" class="field__input" :placeholder="placeholder" :disabled="disabled" />
    <span v-if="error" class="field__message field__message--error">{{ error }}</span>
    <span v-else-if="hint" class="field__message">{{ hint }}</span>
  </label>
</template>

<style scoped>
.field { display: inline-flex; flex-direction: column; gap: 4px; width: 260px; }
.field__label { font-size: 12px; font-weight: 600; color: var(--muted); }
.field__input {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
}
.field--sm .field__input { padding: 4px 8px; font-size: 12px; }
.field--lg .field__input { padding: 12px 14px; font-size: 16px; }
.field__input:focus { outline: 2px solid var(--focus); }
.field__input:disabled { background: var(--surface); color: var(--muted); cursor: not-allowed; }
.field--error .field__input { border-color: var(--danger); }
.field__message { font-size: 12px; color: var(--muted); }
.field__message--error { color: var(--danger); }
</style>
