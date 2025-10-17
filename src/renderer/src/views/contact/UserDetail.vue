<!-- 用户对话框 -->
<template>
  <content-panel><div>
    <user-base-info :userInfo="userInfo"></user-base-info>
        <!-- 更多操作下拉菜单 -->
     <div class="more-op">
        <el-dropdown placement="bottom-end" trigger="click">
            <!-- 下拉菜单触发按钮 -->
            <span class="el-dropdown-link">
            <div class="iconfont icon-more"></div>
            </span>        
            <!-- 下拉菜单内容 -->
            <template #dropdown>
            <el-dropdown-menu>
                <el-dropdown-item @click="addContact2BlackList"> 加入黑名单 </el-dropdown-item>
                <el-dropdown-item @click="delContact"> 删除联系人  </el-dropdown-item>
            </el-dropdown-menu>
            </template>
        </el-dropdown>
      </div>
      </div>
    <!-- 信息条目区域 -->
    <div class="part-item">
      <div class="part-title">个性签名</div>
      <div class="part-content">{{userInfo.personalSignature||'-'}}</div>
    </div>
    <div class="send-message" @click="sendMessage">
      <div class="iconfont icon-chat2"></div>
      <div class="text">发消息</div>
    </div>
    </content-panel>
</template>

<script setup>
import {ref,reactive,getCurrentInstance,nextTick,watch}from 'vue'
const {proxy} = getCurrentInstance()
import { useRoute,useRouter } from 'vue-router'
import {useContactStateStore} from '@/stores/ContactStateStore'
const contactStateStore = useContactStateStore()
const route = useRoute()
const router = useRouter()
const userInfo=ref({});

const loadUserDetail=async(contactId)=>{//获取用户详情
  let result=await proxy.Request({
    url:proxy.Api.getContactUserInfo,
    params:{
      contactId:contactId
    }
  })
  if(!result){
    return;
  }
  userInfo.value=result.data;
}

const addContact2BlackList=async()=>{//加入黑名单
 proxy.Confirm({
    message:"确定将该联系人加入黑名单吗？",
    okfun:async()=>{
        let result=await proxy.Request({
        url:proxy.Api.addContact2BlackList,
        params:{
          contactId:userInfo.value.contactId,
        }
    })
    if(!result){
      return;
    }
    delContactData()
    }
 })
}

const delContact=()=>{//删除联系人
  proxy.Confirm({
    message:"确定删除该联系人吗？",
    okfun:async()=>{
        let result=await proxy.Request({
        url:proxy.Api.delContact,
        params:{
          contactId:userInfo.value.userId,
        }
    })
    if(!result){
      return;
    }
    delContactData()
    }
})}

const delContactData=(contactId)=>{//删除联系人数据
    contactStateStore.setContactReload("REMOVE_USER")//刷新联系人列表
   // contactStateStore.delContact(userInfo.value.userId)//删除联系人数据
}

watch(()=>route.query.contactId,
    (newVal,oldVal)=>{
       if(newVal){
         loadUserDetail(newVal)
     }
    },
    {
        immediate:true, deep:true
    }
)


</script>

<style lang="scss" scoped>
/* 用户信息区域 */
.user-info {
  position: relative;
  
  .more-op {
    position: absolute;
    right: 0px;
    top: 20px;
    
    .icon-more {
      color: #9e9e9e;
      &:hover {
        background: #dddddd;
      }
    }
  }
}

/* 信息条目区域 */
.part-item {
  display: flex;
  border-bottom: 1px solid #eaeaea; /* 修正颜色值 */
  padding: 20px 0px;
  
  .part-title {
    width: 60px;
    color: #9e9e9e;
  }
  
  .part-content {
    flex: 1;
    margin-left: 15px;
    color: #161616; /* 修正颜色值 */
  }
}

/* 消息发送按钮 */
.send-message {
  width: 80px;
  margin: 0 auto;
  text-align: center;
  margin-top: 20px;
  color: #7d8cac; /* 修正颜色值 */
  padding: 5px;
  
  .icon-chat2 {
    font-size: 23px;
  }
  
  .text {
    font-size: 12px;
    margin-top: 5px;
  }
  
  &:hover {
    background: #e9e9e9; /* 修正颜色值 */
    cursor: pointer;
  }
}
</style>
