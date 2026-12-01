<script setup lang="ts">
import { ref } from "vue";

export interface MenuItem {
  label: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    label: string;
    items: MenuItem[];
    variant?: "primary" | "secondary";
    disabled?: boolean;
    defaultOpen?: boolean;
  }>(),
  { variant: "primary", disabled: false, defaultOpen: false },
);

const open = ref(props.defaultOpen);
const picked = ref<string>();

function pick(item: MenuItem) {
  picked.value = item.label;
  open.value = false;
}
</script>

<template>
  <div class="dd">
    <button type="button" class="dd__trigger" :class="`dd__trigger--${variant}`" :disabled="disabled" @click="open = !open">
      {{ label }}
      <span class="dd__caret" aria-hidden="true">{{ open ? "▴" : "▾" }}</span>
    </button>
    <ul v-if="open && !disabled" class="dd__menu" role="menu">
      <li v-for="item in items" :key="item.label">
        <button
          type="button"
          class="dd__item"
          role="menuitem"
          :disabled="item.disabled"
          :class="{ 'dd__item--picked': picked === item.label }"
          @click="pick(item)"
        >
          {{ item.label }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.dd { display: inline-block; position: relative; }
.dd__trigger {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.dd__trigger--primary { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
.dd__trigger--secondary { background: var(--surface); color: var(--text); }
.dd__trigger:disabled { opacity: 0.5; cursor: not-allowed; }
.dd__menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 100%;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
}
.dd__item {
  display: block;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
}
.dd__item:hover:not(:disabled) { background: var(--surface); }
.dd__item:disabled { color: var(--muted); cursor: not-allowed; }
.dd__item--picked { font-weight: 700; }
</style>
