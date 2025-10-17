<template>
  <ContentPanel v-loading="copying" element-loading-text='正在复制文件'>
    <el-form :model="formData" :rules="rules" ref="formDataRef" label-width="80px" @submit.prevent>
      <!--input输入-->
      <el-form-item label="文件管理" prop="" class="file-manage">
        <div class="file-input" :title="formData.sysSetting">{{formData.sysSetting}}</div>
        <div class="tips">文件的默认保存位置</div>
      </el-form-item>
      <el-form-item >
            <el-button type='primary' @click="changeFolder">更改</el-button>
            <el-button type='primary' @click="openLocalFolder">打开文件夹</el-button>
      </el-form-item>
      <!--textarea输入-->
    </el-form>
  </ContentPanel>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

const copying = ref(false)
const formData = reactive({
  sysSetting: ''
})
const rules = reactive({
  sysSetting: [{ required: true, message: '请输入文件管理', trigger: 'blur' }],
})

const changeFolder=()=>{}

const openLocalFolder=()=>{}

</script>

<style lang="scss" scoped>
.file-manage {
  :deep(.el-form-item__content) {
    display: block;
  }
  .file-input {
    background: #fff;
    padding: 0px 5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
  }
  .tips {
    color: #888888;
    font-size: 19px;
  }
}
</style>