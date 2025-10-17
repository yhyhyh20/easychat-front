<template>
  <ContentPanel>
    <el-form ref="formDataRef" label-width="80px" @submit.prevent>
      <el-form-item label="版本信息">
        <div class="version-info">
          <div>EasyChat {{ config.version }}</div>
          <div>
            <el-button type="primary" @click="checkUpdate">检查更新</el-button>
          </div>
        </div>
      </el-form-item>
    </el-form>
  </ContentPanel>
</template>

<script setup>
import config from '../../../../../package.json'
import { ref, getCurrentInstance } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const { proxy } = getCurrentInstance()
const route = useRoute()
const router = useRouter()

// 检测更新功能
const checkUpdate = () => {
  // 这里可以添加实际的更新检查逻辑，例如：
  // 1. 调用API检查最新版本
  // 2. 比较当前版本和最新版本
  // 3. 提示用户更新或自动下载更新
  proxy.$message.info('正在检查更新...')
  // 示例API调用：
  // fetch('https://api.example.com/check-update?version=' + config.version)
  //   .then(response => response.json())
  //   .then(data => {
  //     if (data.newVersion) {
  //       proxy.$message.success(`发现新版本 ${data.newVersion}`)
  //     } else {
  //       proxy.$message.success('当前已是最新版本')
  //     }
  //   })
}
</script>

<style lang="scss" scoped>
.version-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  
  div:first-child {
    font-size: 14px;
    color: #606266;
  }
}
</style>