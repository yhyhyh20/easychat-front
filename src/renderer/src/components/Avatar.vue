<!-- 聊天页面的图片 -->
<template>
  <div>
    <!-- 如果是机器人不显示信息框 -->
    <AvatarBase
    :userId="userId"
    :width="width"
    :borderRadius="borderRadius"
    :showDetail="false"
    v-if="userId==='Urobot'" >
<!--  -->
    </AvatarBase>
    <el-popover
    v-else
    :width="280"
    placement="right-start"
    :show-arrow="false"
    trigger="click"
    transition="none"
    :hide-after="0"
    @show="getContactInfo"
    ref="popoverRef">
    
    <template #reference>
      <AvatarBase
      :userId="userId"
      :width="width"
      :borderRadius="borderRadius"
      :showDetail="false"
      >
      </AvatarBase>
    </template>
    <!--  -->
    <template #default>
        <div class="popover-user-panel">

        <user-base-info :userinfo="userInfo"></user-base-info>
        <!-- -->
        <div class="op-btn" v-if="userId!==userInfoStore.getInfo.userId" >
            <el-button v-if="userInfo.contactStatus==1" type="primary"
            @click="sendMessage">发消息</el-button>
            <el-button v-else type="primary" @click="addContact">加好友
            </el-button>
        </div>
        </div>
    </template>
    </el-popover>
  </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from "vue"
const { proxy } = getCurrentInstance();
import UserBaseInfo from "./UserBaseInfo.vue";
import AvatarBase from './AvatarBase.vue'
import { useUserinfoStore as useUserInfoStore } from "../stores/UserinfoStore";

const userInfoStore = useUserInfoStore();
const props = defineProps({
  userId: {
    type: String,
    default: ""
  },
  width: {
    type: Number,
    default: 40
  },
  borderRadius: {
    type: Number,
    default: 0
  },
  groupId: {
   type:String
  }
})

const userInfo=ref({})
const popoverRef = ref(null)

// 获取用户信息
const getContactInfo = async () => {
    userInfo.value.userId=props.userId
    // console.log('1',userInfoStore.getInfo()[0])
    if(userInfoStore.getInfo().contactId==props.userId){//如果有直接显示
   
      userInfo.value = userInfoStore.getInfo()[0]
    }
    else{
     let result = await proxy.Request({//如果没有请求接口
         url:proxy.Api.getContactInfo,
         params:{
            contactId:props.userId,
         },
         showLoading:false
      })
      if(!result){
        return;
      }
      // console.log('1',result.contactStatus)
      userInfo.value = Object.assign({},result)
      // console.log('2',userInfo.value.contactStatus)
    }
}

//放松消息
const sendMessage = () => {
    
}
//添加好友
const addContact = () => {
    
}

</script>



<style lang="scss" scoped>
.op-btn{
    margin-top: 10px;
    text-align: right;
}
</style>
