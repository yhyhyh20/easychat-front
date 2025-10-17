<template>
    <el-form
      :model="formData"
      :rules="rules"
      ref="formDataRef"
      label-width="80px"
      @submit.prevent
    >
      <el-form-item label="群名称" prop="groupName">
        <el-input maxlength="150" clearable palceholder="请输入群名称"
         v-model.trim="formData.groupName"></el-input>
      </el-form-item>
      <el-form-item label="封面" prop="avatarFile">
        <AvatarUpload v-model="formData.avatarFile" ref="avatarUploadRef"
        @coverFile="saveCover"></AvatarUpload>
      </el-form-item>
      <!-- 加入权限 -->
      <el-form-item label="加入权限" prop="joinType">
        <el-radio-group v-model="formData.joinType">
          <el-radio label="1">管理员同意</el-radio>
          <el-radio label="0">直接</el-radio>
        </el-radio-group>
      </el-form-item>
      <!-- 公告 -->
      <el-form-item label="公告" prop="groupNotice">
        <el-input type="textarea" maxlength="300" row="5" clearable palceholder="请输入群公告"
         v-model.trim="formData.groupNotice"
         :show-word-limit="true" resize="none"></el-input>
      </el-form-item>
      <!-- 创建和修改 -->
      <el-form-item>
        <el-button type="primary" @click="submit">{{ formData.groupId ?'修改群组':'创建群组' }}</el-button>
      </el-form-item>
    
    </el-form>

</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from "vue"
const { proxy } = getCurrentInstance();

const formData = ref({});
const formDataRef = ref();
const rules = {
  groupName: [
    { required: true, message: '请输入群名称' }, 
  ],
  joinType: [
    { required: true, message: '请选择加入权限' },
  ],
  // avatarFile: [
  //   { required: true, message: '请上传群头像' },
  // ],//TODO 上传头像
};

const saveCover=()=>{}
const emit=defineEmits(['editBack'])

const submit =async()=>{
    formDataRef.value.validate(async(valid)=>{
      if(!valid) return;

      let params={}

      Object.assign(params,formData.value)
      let result=await proxy.Request({
        url:proxy.Api.saveGroup,
        params
      })
      if(!result){
        return 
      }
      if(params.groupId){
        proxy.$message.success('修改成功')
      }else{
        proxy.$message.success('创建成功')
    formDataRef.value.resetFileds();
    contactStateStore.setContactReload('MY')
    
    //TODO 重新加载头像
    
    
    }

    })
}
const show=(data)=>{//显示表单
    formDataRef.value.resetFileds();//重置表单
    formData.value=Object.assign({},data)//复制数据
    formData.value.avatarFile=data.groupId//如果有数据，说明是修改，否则是创建
}
defineExpose({
    show
})

</script>

<style lang="scss" scoped>
</style>
