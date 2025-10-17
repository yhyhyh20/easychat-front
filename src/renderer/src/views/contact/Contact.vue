<!-- 通讯录 -->
<template>
  <Layout>
    <template #left-content>
      <div class="a">
     
      <div class="top-search">
        <el-input clearable placeholder="搜索" v-model="searchKey" size="small" @keyup="search">
          <template #suffix>
            <span class="iconfont icon-search"></span>
          </template>
        </el-input>
      </div>
      <div class="contact-list">
        <!-- 遍历partList，item当前索引 -->
        <template v-for="(item,partName) in partList" :key="partName"> 
          <div class="part-title" >{{item.partName}}</div>
          <div class="part-list">
            <div v-for="sub in item.children" :key="sub.name" 
             @click="partJump(sub)"
             :class="['part-item',sub.path==route.path ? 'active' :'']"
             >
              <div :class="['iconfont',sub.icon]" :style="{background: sub.iconBgColor}"></div>  
              <div class="text">{{ sub.name }}</div>
            </div>
          <!-- 遍历联系人contactData联系人数据，contact当前索引 -->
            <template v-for="contact in item.contactData" :key="contact[item.contactId]">
     
              <!-- 高光显示和获取联系人的详细信息 -->
              <div :class="['part-item',
               contact[item.contactId]==route.query.contactId ? 'active' :'']"                 
                @click="contactDetail(contact,item)">    
                     
                <Avatar :userId="contact[item.contactId]" :width="35"></Avatar>
              <div class="text">{{ item.partName=='我的群聊'||item.partName=='我加入的群聊'?contact.groupName : contact.nickName }}</div>
              
               </div>
            </template>
            <!-- 没有数据 -->
            <template v-if="item.contactData&&item.contactData.length==0">
              <div class="no-data">   {{ item.emptyMsg }}</div>
            </template>
          </div>

        </template>

      </div>
    </div>
    </template>
    
    <template #right-content>
      <div class="b">
      <div class="title-panel drag">{{ rightTitle }}</div>
      <router-view v-slot="{Component}">
        <component :is="Component"  ref="ComponentRef"/>
      </router-view>
    </div>
    </template>

  </Layout>
</template>

<script setup>
import { iconProps } from 'element-plus'
import {ref,reactive,getCurrentInstance,nextTick, watch} from 'vue'
const {proxy} = getCurrentInstance()

import { useRoute } from 'vue-router'
import {useUserinfoStore} from '@/stores/UserinfoStore'
import {useRouter} from 'vue-router'
import {useContactStateStore} from '@/stores/ContactStateStore'
const contactStateStore = useContactStateStore()//获取联系人状态
const userinfoStore = useUserinfoStore()
const router = useRouter()
const route = useRoute()
const searchKey = ref('')

const partList=ref([//联系人
  {
    partName:'新朋友',
    children:[
      {name:'搜好友',
        icon:'icon-search',
        iconBgColor:'#fa9d3b',
        path:'/contact/Search'
      },
      {
        name:'新的朋友',
        icon:'icon-plane',
        iconBgColor:'#08bf61',
        path:'/contact/contactNotice',
        showTitle:true,
        countKey:'contactApplyCount'
      }
    ]
  },
  {
    partName:'我的群聊',
    children:[
      {
        name:'新建群聊',
        icon:'icon-add-group',
        iconBgColor:'#1485ee',
        path:'/contact/createGroup'
      },
    ],
    contactId:'groupId',
    showTitle:true,
    contactName:'groupName',
    contactData:[],
    contactPath:'/contact/groupDetail'
  },
  {
    partName:'我加入的群聊',
    contactId:'contactId',
    contactName:'contactName',
    contactData:[],
    showTitle:true,
    contactPath:'/contact/groupDetail',
    emptyMsg:'暂未加入群聊'
  },
  {
    partName:'我的好友',
    children:[],
    contactId:'contactId',
    contactName:'contactName',
    contactData:[],
    contactPath:'/contact/userDetail',
    emptyMsg:'暂无好友'
  }
])
const rightTitle = ref('')

const partJump = (sub)=>{//点击左侧导航栏
 if(sub.showTitle){
  rightTitle.value = sub.name
  }else{
  rightTitle.value = null
  }
  router.push(sub.path)
}
const search = ()=>{
  console.log('search',searchKey.value)
}
 
const loadContact = async (contactType)=>{    //加载联系人
  let res = await proxy.Request({
    url:proxy.Api.loadContact,
    params:{
      contactType
    }
  })
// console.log('res',res)
  if(!res){
    return 
  }
  if(contactType=='GROUP'){//如果是group则是群聊
    partList.value[2].contactData = res.data//加载到我的群聊
  }else if(contactType=='USER'){//如果是user则是好友
    partList.value[3].contactData = res.data//加载到我的好友
  }
  userinfoStore.setInfo(partList.value[3].contactData)//更新好友列表
 

}
loadContact('USER');  //加载好友
loadContact('GROUP');//加载群聊

const loadMyGroup=async()=>{//加载我加入的群聊
  let res = await proxy.Request({
    url:proxy.Api.loadMyGroup,
   showLoading:false,
  })
  if(!res){
    return
  }
  partList.value[1].contactData = res.data//加载到我加入的群聊
}
loadMyGroup()

const contactDetail=(contact,part)=>{//part是当前的联系人,contact是当前的联系人数据
  console.log('contact',contact)
  console.log('part',part)
  if(part.showTitle){//如果是群聊则显示群聊的名字
    rightTitle.value = contact[part.contactName]//获取联系人的名字
  }else{
    rightTitle.value = ''
  }
  router.push({
    path:part.contactPath,
    query:{//传递contactId
      contactId:contact[part.contactId]
    }
  })
}

watch(()=>contactStateStore.contactReload,(newVal,oldVal)=>{//监听联系人的变化
  console.log('newVal',newVal)
 if(!newVal){//如果没有变化则返回
  return
 }
 switch(newVal){
  case 'MY':
    loadMyGroup();
    break;//加载我加入的群聊

  case 'USER': 
  case'GROUP':
    loadContact(newVal);
    break;//加载群聊

    case'DISSOLUTION_GROUP'://
    loadMyGroup()//重新加载我加入的群聊
    router.push('/contact/BlankPage')//跳转到空白页
    rightTitle.value=null
    break;

    case'LEAVE_GROUP'://
    loadContact('GROUP');//重新加载好友
    router.push('/contact/BlankPage')//跳转到空白页
    rightTitle.value=null
    break;

  case'REMOVE_USER'://
    loadContact('USER');//重新加载好友
    router.push('/contact/BlankPage')//跳转到空白页
    rightTitle.value=null
    break;
 }
},{immediate:true,deep:true})
</script>

<style scoped lang="scss">
/* 全局盒模型 */
.a, .b {
  box-sizing: border-box;
}

/* 左侧样式 */
.top-search {
  padding: 12px 16px;
  
  .el-input {
    :deep(.el-input__wrapper) {  /* 覆盖Element UI样式 */
      padding: 0 12px;
      background: #f5f5f5;
      border-radius: 4px;
    }
  }
}

.contact-list {
  height: calc(100vh - 60px); /* 留出搜索框高度 */
  overflow-y: auto;

  .part-title {
    color: #999;
    font-size: 12px;
    padding: 8px 16px;
    margin-top: 12px;
  }

  .part-list {
    .part-item {
      display: flex;
      align-items: center;
      padding: 10px 16px;
      cursor: pointer;
      transition: background 0.3s;
      position: relative;

      &:hover {
        background: #f5f5f5;
      }

      &.active {
        background: #e6f3ff;
        &::after {
          content: "";
          position: absolute;
          right: 0;
          top: 0;
          height: 100%;
          width: 2px;
          background: #1485ee;
        }
      }

      .iconfont {
        width: 28px;
        height: 28px;
        border-radius: 4px;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 12px;
        font-size: 16px;
      }

      .text {
        font-size: 14px;
        color: #333;
      }
    }

    .no-data {
      color: #999;
      font-size: 12px;
      text-align: center;
      padding: 16px 0;
    }
  }
}

/* 右侧样式 */
// .title-panel {
//   padding: 16px 24px;
//   font-size: 18px;
//   font-weight: 500;
//   color: #333;
//   border-bottom: 1px solid #e6e6e6;
  
//   &.drag {
//     -webkit-app-region: drag; /* 支持窗口拖拽 */
//   }
// }

// .router-view {
//   padding: 24px;
//   height: calc(100vh - 60px); /* 留出标题高度 */
//   overflow-y: auto;
// }

// /* 滚动条美化 */
// ::-webkit-scrollbar {
//   width: 6px;
//   height: 6px;
// }
// ::-webkit-scrollbar-thumb {
//   background: rgba(144,147,153,.3);
//   border-radius: 3px;
// }
</style>
