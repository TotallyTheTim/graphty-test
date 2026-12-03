<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    loading?: boolean;
  }>(),
  { variant: "primary", size: "md", disabled: false, loading: false },
);
</script>

<template>
  <button
    type="button"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--loading': loading }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    {{ label }}
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  border: 1px solid transparent;
  border-radius: 6px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.btn--sm { padding: 4px 10px; font-size: 12px; }
.btn--md { padding: 8px 16px; font-size: 14px; }
.btn--lg { padding: 12px 24px; font-size: 16px; }
.btn--primary { background: var(--accent); color: var(--accent-text); }
.btn--secondary { background: var(--surface); color: var(--text); border-color: var(--border); }
.btn--ghost { background: transparent; color: var(--accent); }
.btn--danger { background: var(--danger); color: var(--accent-text); }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn__spinner {
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
}
</style>
