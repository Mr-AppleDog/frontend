<!-- 用户弹窗（对齐后端 User / RegisterDTO） -->
<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
    width="30%"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElFormItem label="登录名" prop="username" v-if="dialogType === 'add'">
        <ElInput v-model="formData.username" placeholder="请输入登录名" />
      </ElFormItem>
      <ElFormItem label="密码" prop="password" v-if="dialogType === 'add'">
        <ElInput
          v-model="formData.password"
          type="password"
          placeholder="请输入密码"
          show-password
        />
      </ElFormItem>
      <ElFormItem label="姓名" prop="realName">
        <ElInput v-model="formData.realName" placeholder="请输入真实姓名" />
      </ElFormItem>
      <ElFormItem label="手机号" prop="phone">
        <ElInput v-model="formData.phone" placeholder="请输入手机号" />
      </ElFormItem>
      <ElFormItem label="邮箱" prop="email">
        <ElInput v-model="formData.email" placeholder="请输入邮箱" />
      </ElFormItem>
      <ElFormItem label="状态" v-if="dialogType === 'edit'">
        <ElSelect v-model="formData.status" placeholder="选择状态">
          <ElOption label="正常" :value="0" />
          <ElOption label="禁用" :value="1" />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="handleSubmit">提交</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { fetchCreateUser, fetchUpdateUser } from '@/api/system-manage'
  import type { FormInstance, FormRules } from 'element-plus'

  type UserListItem = Api.SystemManage.UserListItem

  interface Props {
    visible: boolean
    type: string
    userData?: Partial<UserListItem>
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)
  const formRef = ref<FormInstance>()

  // 表单数据（对齐后端 RegisterDTO / User 字段）
  const formData = reactive({
    username: '',
    password: '',
    realName: '',
    phone: '',
    email: '',
    status: 0
  })

  const rules: FormRules = {
    username: [
      { required: true, message: '请输入登录名', trigger: 'blur' },
      { min: 5, max: 20, message: '长度在 5 到 20 个字符', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      { min: 5, max: 20, message: '长度在 5 到 20 个字符', trigger: 'blur' }
    ],
    realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    phone: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }],
    email: [{ type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }]
  }

  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.userData
    const row = props.userData

    Object.assign(formData, {
      username: isEdit && row ? row.username || '' : '',
      password: '',
      realName: isEdit && row ? row.realName || '' : '',
      phone: isEdit && row ? row.phone || '' : '',
      email: isEdit && row ? row.email || '' : '',
      status: isEdit && row ? (row.status ?? 0) : 0
    })
  }

  watch(
    () => [props.visible, props.type, props.userData],
    ([visible]) => {
      if (visible) {
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      await formRef.value.validate()

      if (dialogType.value === 'add') {
        await fetchCreateUser({
          username: formData.username,
          password: formData.password,
          realName: formData.realName,
          phone: formData.phone,
          email: formData.email
        })
        ElMessage.success('添加成功')
      } else {
        const userId = props.userData?.id
        if (userId) {
          await fetchUpdateUser(userId, {
            realName: formData.realName,
            phone: formData.phone,
            email: formData.email,
            status: formData.status
          })
          ElMessage.success('更新成功')
        }
      }

      dialogVisible.value = false
      emit('submit')
    } catch {
      // 表单验证失败
    }
  }
</script>
