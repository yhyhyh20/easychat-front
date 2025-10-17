<template>
  <div>
 <content-panel>
    <div class="search-form">
        <el-input placeholder="请输入用户id或群组id" v-model="contactId"
        size="large" @keydown.enter="search" />
        <div class="search-btn iconfont icon-search" @click="search"></div>     
    </div>
    <div v-if="searchResult&& Object.keys(searchResult).length>0"
         class="search-result-panel">
        <div class="search-result" >
            <span class="contact-type">{{ contactTypeName }}</span>
          <user-base-info :userInfo="searchResult" :showArea="searchResult.contactType=='USER'"></user-base-info>
        </div>
        <div class="op-btn" v-if="searchResult.contactId!=userInfoStore.getInfo().userId">
          <!-- 空,自己，拉黑,删除，群组，没有好友 -->
            <el-button
            type="primary"
            v-if="
            searchResult.status==null||searchResult.status==0||
            searchResult.status==2||searchResult.status==3||
            searchResult.status==4"
            @click="applyContact">
            {{ searchResult.contactType=='USER' ?'添加到联系人':'申请加入群组' }}
            </el-button>
            <el-button  type="primary" v-if="searchResult.status==1" 
            @click="sendMessage">发消息</el-button>
            <span v-if="searchResult.status==5||searchResult.status==6">被拉黑</span>
        </div> 
        </div>
         <div v-if="!searchResult||Object.keys(searchResult).length==0">没结果</div>
 </content-panel>
 <SearchAdd ref="searchAddRef" @reload="resetFrom"></SearchAdd>
</div>
</template>

<script setup>
import SearchAdd from "./SearchAdd.vue"
import { ref, reactive, getCurrentInstance, nextTick,computed } from "vue"
import { ElMessage as Message} from "element-plus";
const { proxy } = getCurrentInstance();
import { useUserinfoStore} from "../../stores/UserinfoStore"
const userInfoStore=useUserinfoStore()
const contactTypeName=computed(()=>{//搜索返回的类型
    if(userInfoStore.getInfo().userId==searchResult.value.contactId){
        return "自己"
    }
    if(searchResult.value.contactType=='USER'){
        return "用户"
    }
    if(searchResult.value.contactType=='GROUP'){
        return "群组"
    }
  
})
const searchResult=ref({})
const contactId = ref("")
const searchAddRef=ref(null)

const search = async() => {
    if(!contactId.value){//提示信息
        proxy.Message.warning("请输入用户id或群组id")
        return
    }
   const result =await proxy.Request({//搜索请求
    url:proxy.Api.search,
    params:{
        contactId:contactId.value
    },
 
   })
  //  console.log(result)
   if(!result){//返回结果
    return Message .error("搜索失败")
   }
  // console.log("result.data",result.data)
  // console.log('search',searchResult.value)
    searchResult.value=result.data
//     // nextTick(()=>{
//     //     proxy.$refs.searchResult.show()
//     // })
//     }
}
const applyContact=async()=>{//申请添加
  // console.log('searchResult',searchResult.value)
  searchAddRef.value.show(searchResult.value)  
}
const resetFrom=()=>{
  searchResult.value={}
  contactId.value=undefined
}
</script>

<style lang="scss" scoped>
.search-form {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;

  .el-input {
    width: 300px;
  }

  .search-btn {
    width: 40px;
    height: 40px;
    line-height: 40px;
    text-align: center;
    background: #409eff;
    color: white;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.3s;

    &:hover {
      background: #66b1ff;
    }
  }
}

.search-result-panel {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 20px;

  .contact-type {
    display: inline-block;
    padding: 2px 8px;
    background: #f0f2f5;
    border-radius: 3px;
    font-size: 12px;
    margin-bottom: 10px;
  }

  .op-btn {
    margin-top: 15px;
    display: flex;
    gap: 10px;
    align-items: center;

    span {
      color: #f56c6c;
      font-size: 14px;
    }
  }
}
</style>
