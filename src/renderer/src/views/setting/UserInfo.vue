<template>
    <ContentPanel>
      <div class="user-info" v-if="showType==0">
        <UserBaseInfo :userInfo="userInfo"></UserBaseInfo>
        <div class="more-op">
          <el-dropdown placement="bottom-end" trigger="click">
            <span class="el-dropdown-link">
              <div class="iconfont icon-more"></div>
            </span>
            <!-- 下拉菜单 -->
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="changePart(1)">修改个人信息</el-dropdown-item>
                <el-dropdown-item @click="changePart(2)">修改密码</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
  
      <div class="part-item">
        <div class="part-title">朋友权限</div>
        <div class="part-content">
          {{ userInfo.joinType === 0 ? '直接加入' : '加为好友时需要验证' }}
        </div>
      </div>
  
      <div class="part-item">
        <div class="part-title">个性签名</div>
        <div class="part-content">{{ userInfo.personalSignature || '-' }}</div>
      </div>
  {{  }}
      <div class="logout" v-if="showType==0">
        <el-button @click="logout">退出登录</el-button>
      </div>
      <div v-if="showType==1">
        <UserInfoEdit :data="userInfo" @editBack="editBack"></UserInfoEdit>
      </div>
      <div v-if="showType==2">
        <UserInfoPassword @editBack="editBack"></UserInfoPassword>
      </div>
    </ContentPanel>
  </template>
  
  <script setup>
  import UserInfoEdit from './UserInfoEdit.vue'
  import UserInfoPassword from './UserInfoPassword.vue'
  import { ref, onMounted } from 'vue'
  import { useRouter,useRoute } from 'vue-router'
  import { ElMessageBox } from 'element-plus'
  import { getCurrentInstance } from 'vue'
  const { proxy } = getCurrentInstance()

  const route = useRoute()
  const router = useRouter()
  const userInfo = ref({})
  //获取用户信息
    const getUserInfo = async () => {
        let result = await proxy.Request({
        url:proxy.Api.getUserInfo,
        
        })
        if(!result){
         return;
        }
        userInfo.value = result.data
    }
    getUserInfo()

    const editBack = () => {
        showType.value = 0
        getUserInfo() }


  const showType = ref(0)
  const changePart = (part) => {
    showType.value = part
    console.log('aa',showType.value)
  }
  
  const logout = () => {
    ElMessageBox.confirm('确定要退出登录吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
    
      router.push('/login')
    }).catch(() => {
  
    })
  }


  </script>
  
  <style lang="scss" scoped>
  .user-info {
    position: relative;
    padding: 20px;
  }
  
  .more-op {
    position: absolute;
    top: 20px;
    right: 20px;
  }
  
  .part-item {
    margin: 20px 0;
    padding: 0 20px;
  
    .part-title {
      font-weight: bold;
      margin-bottom: 10px;
      color: #666;
    }
  
    .part-content {
      padding: 10px
    }
}

 .logout {
    text-align: center;  
 }
  </style>