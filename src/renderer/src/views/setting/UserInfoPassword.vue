<template>
  <div>
    <el-form :model="formData" :rules="rules" ref="formDataRef" label-width="80px" @submit.prevent>
      <el-form-item label="密码" prop="password">
        <el-input
          type="password"
          clearable
          placeholder="请输入新密码"
          v-model.trim="formData.password"
          show-password
        ></el-input>
      </el-form-item>
      
      <el-form-item label="确认密码" prop="rePassword">
        <el-input
          type="password"
          clearable
          placeholder="请再次输入新密码"
          v-model.trim="formData.rePassword"
          show-password
        ></el-input>
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="saveUserInfo">修改密码</el-button>
        <el-button link @click="cancel">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const formData = ref({
  password: '',
  rePassword: ''
})

const validateRePassword=(rule, value, callback) => {
  if (value !== formData.value.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const formDataRef = ref()

const rules = {
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  rePassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateRePassword, trigger: 'blur' }
  ]
}

const emit=defineEmits(['editBack'])

const saveUserInfo=()=>{

  formDataRef.value.validate(valid => {
    if (!valid) {
      return
    }
  proxy.Confirm({
    message:'确认修改密码吗？',
    okfun:async ()=>{
      let params={}
      Object.assign(params,formData.value)

      let result=await proxy.Request({
        url:proxy.Api.updatePassword,
        params
      })
      if(!result){
        return
      }
      proxy.Message.success("请重新登录",()=>{
          window.ipcrender.send('reLogin')
      })
    }
  })
  })
}

function cancel() {
  // 取消操作逻辑
  formDataRef.value.resetFields()
}
</script>

<style lang="scss" scoped>
</style>