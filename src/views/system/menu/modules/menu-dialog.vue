<!-- 菜单弹窗（对齐后端 MenuCreateDTO / MenuUpdateDTO） -->
<template>
  <ElDialog
    :title="dialogTitle"
    :model-value="visible"
    @update:model-value="handleCancel"
    width="860px"
    align-center
    class="menu-dialog"
    @closed="handleClosed"
  >
    <ArtForm
      ref="formRef"
      v-model="form"
      :items="formItems"
      :rules="rules"
      :span="width > 640 ? 12 : 24"
      :gutter="20"
      label-width="100px"
      :show-reset="false"
      :show-submit="false"
    >
      <template #menuType>
        <ElRadioGroup v-model="form.menuType" :disabled="disableMenuType">
          <!-- 对齐后端 MenuTreeVO.menuType: 0=目录 1=菜单 2=按钮 -->
          <ElRadioButton :value="0" label="0">目录</ElRadioButton>
          <ElRadioButton :value="1" label="1">菜单</ElRadioButton>
          <ElRadioButton :value="2" label="2">按钮</ElRadioButton>
        </ElRadioGroup>
      </template>
      <template #icon>
        <IconPicker v-model="form.icon" />
      </template>
    </ArtForm>

    <template #footer>
      <span class="dialog-footer">
        <ElButton @click="handleCancel">取 消</ElButton>
        <ElButton type="primary" @click="handleSubmit">确 定</ElButton>
      </span>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormRules } from 'element-plus'
  import { ElIcon, ElTooltip, ElMessage } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import type { FormItem } from '@/components/core/forms/art-form/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import IconPicker from './icon-picker.vue'
  import { useWindowSize } from '@vueuse/core'

  const { width } = useWindowSize()

  type MenuTreeNode = Api.SystemManage.MenuTreeNode

  const createLabelTooltip = (label: string, tooltip: string) => {
    return () =>
      h('span', { class: 'flex items-center' }, [
        h('span', label),
        h(ElTooltip, { content: tooltip, placement: 'top' }, () =>
          h(ElIcon, { class: 'ml-0.5 cursor-help' }, () => h(QuestionFilled))
        )
      ])
  }

  // 对齐后端 MenuCreateDTO 字段
  interface MenuFormData {
    parentId: number
    menuName: string
    menuCode: string
    menuType: number // 0=目录 1=菜单 2=按钮
    path: string
    component: string
    icon: string
    visible: number // 0=隐藏 1=显示
    sort: number
    permission: string // 按钮(MenuType=2)的权限标识
  }

  interface Props {
    visible: boolean
    editData?: MenuTreeNode | any
    type?: 'menu' | 'button'
    lockType?: boolean
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit', data: MenuFormData): void
  }

  const props = withDefaults(defineProps<Props>(), {
    visible: false,
    type: 'menu',
    lockType: false
  })

  const emit = defineEmits<Emits>()

  const formRef = ref()
  const isEdit = ref(false)

  const form = reactive<MenuFormData>({
    parentId: 0,
    menuName: '',
    menuCode: '',
    menuType: 1,
    path: '',
    component: '',
    icon: '',
    visible: 1,
    sort: 0,
    permission: ''
  })

  const rules = reactive<FormRules>({
    menuName: [
      { required: true, message: '请输入菜单名称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ],
    menuCode: [{ required: true, message: '请输入菜单编码', trigger: 'blur' }],
    menuType: [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
    permission: [{ required: true, message: '请输入权限标识', trigger: 'blur' }]
  })

  const formItems = computed<FormItem[]>(() => {
    const baseItems: FormItem[] = [{ label: '菜单类型', key: 'menuType', span: 24 }]

    // 目录(0) 或 菜单(1)
    if (form.menuType === 0 || form.menuType === 1) {
      return [
        ...baseItems,
        { label: '菜单名称', key: 'menuName', type: 'input', props: { placeholder: '菜单名称' } },
        {
          label: '菜单编码',
          key: 'menuCode',
          type: 'input',
          props: { placeholder: '如：System 或 system_user' }
        },
        {
          label: createLabelTooltip(
            '路由地址',
            '一级菜单：以 / 开头的绝对路径（如 /system）\n二级及以下：相对路径（如 user、role）'
          ),
          key: 'path',
          type: 'input',
          props: { placeholder: '如：/system 或 user' }
        },
        {
          label: createLabelTooltip(
            '组件路径',
            '目录：留空或填 Layout\n菜单页面：填写组件路径（如 /system/user）'
          ),
          key: 'component',
          type: 'input',
          props: { placeholder: '如：/system/user' }
        },
        { label: '图标', key: 'icon' },
        {
          label: '排序',
          key: 'sort',
          type: 'number',
          props: { min: 0, controlsPosition: 'right', style: { width: '100%' } }
        },
        {
          label: '是否可见',
          key: 'visible',
          type: 'select',
          props: {
            options: [
              { label: '显示', value: 1 },
              { label: '隐藏', value: 0 }
            ]
          }
        }
      ]
    }

    // 按钮(2)
    if (form.menuType === 2) {
      return [
        ...baseItems,
        {
          label: '按钮名称',
          key: 'menuName',
          type: 'input',
          props: { placeholder: '如：新增、编辑、删除' }
        },
        {
          label: '按钮编码',
          key: 'menuCode',
          type: 'input',
          props: { placeholder: '如：sys_user_add' }
        },
        {
          label: createLabelTooltip(
            '权限标识',
            '后端权限码格式：模块:资源:操作\n如：tenant:user:add、tenant:role:edit'
          ),
          key: 'permission',
          type: 'input',
          props: { placeholder: '如：tenant:user:add' }
        },
        {
          label: '排序',
          key: 'sort',
          type: 'number',
          props: { min: 0, controlsPosition: 'right', style: { width: '100%' } }
        }
      ]
    }

    return baseItems
  })

  const dialogTitle = computed(() => {
    const typeLabels = { 0: '目录', 1: '菜单', 2: '按钮' }
    const type = typeLabels[form.menuType as keyof typeof typeLabels] || '菜单'
    return isEdit.value ? `编辑${type}` : `新建${type}`
  })

  const disableMenuType = computed(() => {
    if (isEdit.value) return true
    return props.lockType
  })

  const resetForm = (): void => {
    formRef.value?.reset()
    form.menuType = 1
  }

  /**
   * 加载编辑数据（对齐 MenuTreeNode 字段）
   */
  const loadFormData = (): void => {
    if (!props.editData) return
    isEdit.value = true

    const row = props.editData as MenuTreeNode
    form.parentId = row.parentId || 0
    form.menuName = row.menuName || ''
    form.menuCode = row.menuCode || ''
    form.menuType = row.menuType
    form.path = row.path || ''
    form.component = row.component || ''
    form.icon = row.icon || ''
    form.visible = row.visible
    form.sort = row.sort || 0
    form.permission = row.permission || ''
  }

  const handleSubmit = async (): Promise<void> => {
    if (!formRef.value) return
    try {
      await formRef.value.validate()
      emit('submit', { ...form })
      handleCancel()
    } catch {
      ElMessage.error('表单校验失败，请检查输入')
    }
  }

  const handleCancel = (): void => {
    emit('update:visible', false)
  }

  const handleClosed = (): void => {
    resetForm()
    isEdit.value = false
  }

  watch(
    () => props.visible,
    (newVal) => {
      if (newVal) {
        // 根据 type prop 设置 menuType
        form.menuType = props.type === 'button' ? 2 : 1
        // 如果是添加子菜单，设置 parentId
        if (props.editData && (props.editData as any)._addChild) {
          form.parentId = props.editData.id
        } else if (props.editData) {
          nextTick(() => loadFormData())
        }
      }
    }
  )

  watch(
    () => props.type,
    (newType) => {
      if (props.visible) {
        form.menuType = newType === 'button' ? 2 : 1
      }
    }
  )
</script>
