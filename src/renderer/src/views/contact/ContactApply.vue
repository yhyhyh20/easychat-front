<template>
  <ContentPanel
      :showTopBorder="true"
      :infinite-scroll-immediate="false"
      v-infinite-scroll="loadApply"
  >
  <div>
    <div class="apply-item" v-for="item in applyList" :key="item.contactId">
      <div :class="['contact-type',item.contactType==0?'user-contact':'']">
        {{ item.contactType==0?'用户':'群聊'  }}
      </div>
      <Avatar :wdith="50" :userId="item.applyUserId"></Avatar>
      <div class="contact-info">
        <div class="nick-name">{{ item.contactName }}</div>
        <div class="apply-info">{{ item.applyInfo }}</div>
      </div>
      <div class="op-btn">

        <div v-if="item.status==0">
           <el-dropdown palcement="bottom-end" trigger="click">
              <span>
                <el-button type="primary" size="small">接受</el-button>
              </span>
              <!-- 操作按钮 -->
              <template #dropdown> 
                  <el-dropdown-item @click="dealWithApply(item.applyId, item.contactType, 1)">同意</el-dropdown-item>
                  <el-dropdown-item @click="dealWithApply(item.applyId, item.contactType, 2)">拒绝</el-dropdown-item>
                  <el-dropdown-item @click="dealWithApply(item.applyId, item.contactType, 3)">拉黑</el-dropdown-item>         
              </template>
           </el-dropdown>
          </div>
        <div v-else>
          <div class="result-name">{{ item.statusName }}</div>
      </div>
    </div>
  </div>
  <!-- 如果没有数据 -->
  <div v-if="applyList.length==0" class="no-data">暂无申请</div>
  </div>
  </ContentPanel>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()
import {useContactStateStore} from '@/stores/ContactStateStore'//获取联系人状态
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
const contactStateStore = useContactStateStore()//获取联系人状态

const applyList = ref([])
let pageNo=0
let pageTotal=1
const loadApply = async() => {
  pageNo++
  if(pageNo>pageTotal){//如果没有更多了则返回
      return;
  }
  let result = await proxy.Request({
      url: proxy.Api.loadApply,
      params: {}
  })
  if(!result) {
      return;
  }
  pageTotal=result.data.pageTotal;
  if(result.data.pageNo==1){
    applyList.value = [];
  }
  applyList.value = applyList.value.concat(result.data.list);
  pageNo=result.data.pageNo;
}
loadApply()
const dealWithApply = async(applyId, contactType, status) => {//处理请求
  contactStateStore.setContactReload(null);
  proxy.Confirm({
      message: '确定要操作吗？',
      okfun:async()=>{ 
        let result = await proxy.Request({
        url: proxy.Api.dealWithApply,
        params: {
            applyId,
            contactType,
            status
        }
  }) 
  if(!result){
    return;
  }
  
  pageNo=0;
  loadApply();
  if(contactType==0&&status==1){//如果是用户且同意了则更新好友列表
    contactStateStore.setContactReload('USER');//更新好友列表
    }else if(contactType==1&&status==1){
      contactStateStore.setContactReload('GROUP');//更新我加入的群聊
      
    }
  }
  })
}
//todo 监听新朋友数量

</script>

<style lang="scss" scoped>

.apply-item {
    display: flex;
    align-items: center;
    border-bottom: 1px solid #e0e0e0; // 添加边框颜色
    padding: 10px 0px;
    
    .contact-type {
        display: flex;
        justify-content: center;
        writing-mode: vertical-rl;
        vertical-align: middle;
        background: #2cb6fe;
        color: #fff;
        border-radius: 5px 0px 0px 5px;
        height: 50px;
        padding: 0 5px; // 添加内边距
    }
    
    .user-contact {
        background: #08bf61; // 修正颜色值(统一为#08bf61)
    }
    
    .contact-info {
        width: 260px;
        margin-left: 10px;
        
        .nick-name {
            color: #000000; // 修正颜色值(去掉多余的0)
            font-weight: 500; // 添加字体粗细
        }
        
        .apply-info {
            color: #999999;
            font-size: 12px;
            margin-top: 5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }
    
    .op-btn {
        width: 50px;
        text-align: center;
        
        .result-name {
            color: #999999;
            font-size: 12px;
            margin-top: 3px; // 添加间距
        }
    }
}
</style>
