<!-- 申请信息框 -->
<template>
  <div>
    <DiaLog
    :show="dialogConfig.show"
    :title="dialogConfig.title"
    :buttons="dialogConfig.buttons"
    width="400px"
    :showCancel="false"
    @close="dialogConfig.show = false">
<el-form
  :model="formData"
  :rules="rules"
  ref="formDataRef"
  @submit.prevent
>
<!--input输入-->
  <el-form-item label="" prop="" >
    <el-input clearable 
    placeholder="请输入申请信息"
     v-model.trim="formData.applyInfo"
     type="textarea"
     :rows="5"
     resize="none"
     show-word-limit
     maxlength="100"
     ></el-input>
  </el-form-item>
</el-form>
    </DiaLog>
  </div>
</template>

<script setup>
//import DiaLog from "@/components/Dialog.vue";
import { ref, reactive, getCurrentInstance, nextTick } from "vue"
import { useUserinfoStore as useUserInfoStore } from "@/stores/UserinfoStore";

import {useContactStateStore} from '@/stores/ContactStateStore'
const contactStateStore = useContactStateStore()

const { proxy } = getCurrentInstance();
const userInfoStore = useUserInfoStore();
const formDataRef = ref(null)
const formData=ref({})
const emit=defineEmits(['reload'])//子组件执行reload则父组件执行对应方法
const rules={
    title:[{required:true,message:'请输入标题'}]
}

const dialogConfig = ref({//弹窗配置
  show: false,
  title: "提交申请",
  buttons: [
   {
    type: "primary",
    text: "确定",
    click: (e) => {
      submitApply();
    },
  },
 ],
});
const submitApply = async() => {//提交申请
    const {contactId,contactType,applyInfo}=formData.value;
    let result = await proxy.Request({
        url:proxy.Api.applyAdd,
        params:{
            contactId,
            contactType,
            applyInfo
            }
        })
 if(!result){
   return;
 }
//  console.log('添加返回数据',result)

//  if(result.data==0){
//     proxy.Message.success("添加成功")
//  }else{
//     proxy.Message.success("申请成功，等待对方同意")
//  }
 dialogConfig.value.show = false;//关闭窗口
 emit('reload')//刷新列表
//  if(result.data==0){
  contactStateStore.setContactReload(contactType)
//  }
};



const show= (data) => {//申请好友信息框
  dialogConfig.value.show = true;//打开窗口
  nextTick(() => {
    formDataRef.value.resetFields();//重置表单
    formData.value=Object.assign({},data);//赋值
    formData.value.applyInfo='我是'+userInfoStore.getInfo().nickName
  });
};
defineExpose({
  show,
})
</script>

<style lang="scss" scoped>
</style>
