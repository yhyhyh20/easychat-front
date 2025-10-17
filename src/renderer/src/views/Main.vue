<!-- 窗口布局 -->
<template>
  <div class="main-container">
    <!-- 新增窗口控制容器 -->
     <div class="a"></div>
    <div class="window-controls">
      <win-op :showSetTop="true" closeType="1" />
    </div>
  <div class="main">
    <!-- 左边菜单 -->
    <div class="left-sider">
      <div></div>

      <div class="menu-list">
        <template v-for="item in menuList">
          <div :class="['tab-item iconfont',item.icon,item.path==currentMenu?'active':'']" v-if="item.position=='top'"  @click="changeMenu(item)" :key="item.name">
            <template v-if="item.name=='chat'">

            </template>
          </div>
        </template>
      </div>
      <div class="menu-list menu-botton">
        <template v-for="item in menuList">
          <div :class="['tab-item iconfont',item.icon,item.path==currentMenu?'active':'']" v-if="item.position=='bottom'" @click="changeMenu(item)" :key="item.name"></div>
        </template>
      </div>
    </div>

<!-- 右边 -->
    <div class="right-container">
      <router-view v-slot="{Component}">
        <keep-alive include="chat">
          <component :is="Component" ref="component"></component>
        </keep-alive>
      </router-view>
    </div> 
  </div>
  </div>
</template>

<script setup>

import { useRouter } from 'vue-router'
import { ref, reactive, getCurrentInstance, nextTick ,onMounted}from'vue'
const{ proxy } = getCurrentInstance()
import { useUserinfoStore } from '@/stores/UserinfoStore'
const userinfoStore=useUserinfoStore()

const router = useRouter()
const menuList = ref([
  {
    name:'chat',
    icon:'icon-chat',
    path:'/chat',
    countKey:'chatCount',
    position:'top'
  },
  {
    name:'contact',
    icon:'icon-user',
    path:'/contact',
    countKey:'contactApplyCount',
    position:'top'
  },
  {
    name:'setting',
    icon:'icon-more2',
    path:'/setting',
    position:'bottom'
  }
])
const currentMenu=ref(menuList.value[0])
const changeMenu=(item)=>{
  currentMenu.value=item
  // console.log(item)
  router.push(item.path)
}

const getLoginInfo=async()=>{//获取登录信息
  const res =await proxy.Request({
    url:proxy.Api.getUserInfo,
  })
  if(!res){
    return
  }
  userinfoStore.setInfo(res.data)
}
onMounted(()=>{
  getLoginInfo()
})
</script>


<style lang="scss" scoped>
.main-container {
  
   position: relative;
  height: 100vh;
  overflow: hidden;
}

.window-controls {
  position: absolute;
  top: 0px;
  right:200px;
  z-index: 0;
  -webkit-app-region: no-drag;
  
  // 适配黑暗模式
  @media (prefers-color-scheme: dark) {
    --win-op-color: rgba(255,255,255,0.8);
    --win-op-hover-bg: rgba(255,255,255,0.1);
  }
}

// 修改原有.main样式
.a{
   -webkit-app-region: drag;
  background: #2a2a2a;
  height: 40px;
  width: 11%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 9999;
}
.main {
  height: 100vh;
  display: flex;
 // background: #f5f5f5;
  // 增加padding防止内容被遮挡
  padding-top: 30px; // 根据控制栏高度调整

  
}
.main {
  height: 100vh;
  display: flex;
  background: #f5f5f5;

  .left-sider {
    width: 72px;
    background: #2a2a2a;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12px 0;
    position: relative;

    .menu-list {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;

      &.menu-botton {
        margin-top: auto; // 将底部菜单推到容器底部
      }

      .tab-item {
        width: 40px;
        height: 40px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.6);
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        &.active {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }
      }
    }
  }

  .right-container {
    flex: 1;
    height: 100vh;
    overflow: hidden;
    background: #fff;
   // border-radius: 16px 0 0 0;
    box-shadow: -2px 0 4px rgba(0, 0, 0, 0.05);

    // 路由视图容器样式
    > div {
      height: 100%;
    }
  }
}

// 图标字体样式
.iconfont {
  font-size: 24px;
  &::before {
    display: block;
  }
}
</style>

