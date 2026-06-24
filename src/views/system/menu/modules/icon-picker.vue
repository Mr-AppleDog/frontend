<script setup lang="ts">
  import { Icon } from '@iconify/vue'

  interface Props {
    modelValue: string
  }
  interface Emits {
    (e: 'update:modelValue', value: string): void
  }

  defineProps<Props>()
  const emit = defineEmits<Emits>()

  const visible = ref(false)
  const keyword = ref('')

  // 常用 Iconify (Remix Icon) 图标集
  const ICON_LIST = [
    'ri:home-line',
    'ri:user-line',
    'ri:user-settings-line',
    'ri:settings-3-line',
    'ri:menu-2-line',
    'ri:apps-2-line',
    'ri:grid-line',
    'ri:shopping-bag-3-line',
    'ri:store-2-line',
    'ri:dashboard-line',
    'ri:layout-line',
    'ri:file-list-3-line',
    'ri:folder-line',
    'ri:bar-chart-2-line',
    'ri:pie-chart-2-line',
    'ri:search-line',
    'ri:edit-line',
    'ri:delete-bin-6-line',
    'ri:add-line',
    'ri:save-line',
    'ri:close-line',
    'ri:check-line',
    'ri:lock-line',
    'ri:key-2-line',
    'ri:shield-keyhole-line',
    'ri:eye-line',
    'ri:notification-3-line',
    'ri:mail-line',
    'ri:phone-line',
    'ri:calendar-line',
    'ri:time-line',
    'ri:database-2-line',
    'ri:server-line',
    'ri:cloud-line',
    'ri:link',
    'ri:logout-box-line',
    'ri:information-line',
    'ri:error-warning-line',
    'ri:star-line',
    'ri:download-line',
    'ri:upload-line',
    'ri:refresh-line',
    'ri:filter-3-line',
    'ri:tools-line',
    'ri:building-line',
    'ri:team-line',
    'ri:customer-service-2-line',
    'ri:checkbox-blank-line'
  ]

  const filteredIcons = computed(() => {
    const kw = keyword.value.trim().toLowerCase()
    return kw ? ICON_LIST.filter((n) => n.toLowerCase().includes(kw)) : ICON_LIST
  })

  const select = (name: string) => {
    emit('update:modelValue', name)
    visible.value = false
  }
</script>

<template>
  <ElPopover :visible="visible" :width="380" trigger="click" placement="bottom-start">
    <template #reference>
      <ElInput
        :model-value="modelValue"
        placeholder="点击选择图标"
        readonly
        @click="visible = true"
      >
        <template #prepend>
          <Icon :icon="modelValue || 'ri:checkbox-blank-line'" width="18" />
        </template>
      </ElInput>
    </template>

    <div class="icon-picker-panel">
      <ElInput v-model="keyword" placeholder="搜索图标名" clearable size="small" />
      <ElScrollbar height="240px">
        <div class="icon-grid">
          <div
            v-for="name in filteredIcons"
            :key="name"
            class="icon-cell"
            :class="{ active: name === modelValue }"
            @click="select(name)"
          >
            <Icon :icon="name" width="20" />
          </div>
        </div>
      </ElScrollbar>
    </div>
  </ElPopover>
</template>

<style scoped>
  .icon-picker-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .icon-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 6px;
  }

  .icon-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 36px;
    cursor: pointer;
    border-radius: 4px;
    transition: background 0.2s;
  }

  .icon-cell:hover {
    background: var(--el-color-primary-light-9);
  }

  .icon-cell.active {
    color: #fff;
    background: var(--el-color-primary);
  }
</style>
