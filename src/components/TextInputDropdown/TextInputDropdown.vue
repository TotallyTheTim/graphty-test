<script setup lang="ts">
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{
    label: string;
    options: string[];
    modelValue?: string;
    placeholder?: string;
    disabled?: boolean;
    defaultOpen?: boolean;
  }>(),
  { modelValue: "", placeholder: "", disabled: false, defaultOpen: false },
);

const value = ref(props.modelValue);
const open = ref(props.defaultOpen);
const matches = computed(() => props.options.filter(o => o.toLowerCase().includes(value.value.toLowerCase())));

function choose(option: string) {
  value.value = option;
  open.value = false;
}
</script>

<template>
  <div class="combo">
    <label class="combo__label">
      <span>{{ label }}</span>
      <input
        v-model="value"
        class="combo__input"
        :placeholder="placeholder"
        :disabled="disabled"
        @focus="open = true"
        @input="open = true"
      />
    </label>
    <ul v-if="open && !disabled" class="combo__list" role="listbox">
      <li v-for="option in matches" :key="option">
        <button type="button" class="combo__option" role="option" @click="choose(option)">
          {{ option }}
        </button>
      </li>
      <li v-if="matches.length === 0" class="combo__empty">No matches</li>
    </ul>
  </div>
</template>

<style scoped>
.combo { position: relative; display: inline-block; width: 260px; }
.combo__label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; font-weight: 600; color: var(--muted); }
.combo__input {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-weight: 400;
}
.combo__input:disabled { background: var(--surface); color: var(--muted); cursor: not-allowed; }
.combo__list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
}
.combo__option {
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
}
.combo__option:hover { background: var(--surface); }
.combo__empty { padding: 6px 10px; color: var(--muted); font-size: 13px; }
</style>
