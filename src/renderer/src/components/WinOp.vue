<!-- 导航窗的放大缩小关闭按钮 -->
<template>
  
  <div class="win-op no-drag">
    <div
      v-if="showSetTop"
      :class="['iconfont icon-top', isTop ? 'win-top' : '']"
      @click="top"
      :title="isTop ? '取消置顶' : '置顶'"
    ></div>
    <div v-if="showMin" class="iconfont icon-min" @click="min" title="最小化"></div>
    <div v-if="showMax" class="iconfont icon-max" @click="max" :title="isMax ? '还原' : '最大化'"></div>
    <div v-if="showClose" class="iconfont icon-close" @click="close" title="关闭"></div>
    <div class="iconfont icon-restore" @click="restore" title="还原"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const props = defineProps({
  showSetTop: {
    type: Boolean,
    default: true
  },
  showMin: {
    type: Boolean,
    default: true
  },
  showMax: {
    type: Boolean,
    default: true
  },
  showClose: {
    type: Boolean,
    default: true
  },
  closeType: {
    type: String,
    default: 1
  }
});

const emit = defineEmits(['closeCallback']);

const isMax = ref(false);
const isMin = ref(false);
const isTop = ref(false);

const winOp = (action, data) => {//窗口操作
  window.ipcRenderer.send('winTitleOp', { action, data });
};

const setAlwaysOnTop = (flag) => {//设置窗口置顶
  winOp('top', flag);
};

const top = () => {//置顶窗口
  isTop.value = !isTop.value;
  setAlwaysOnTop(isTop.value);
};

const min = () => {//最小化窗口
 
  isMin.value = true;
  winOp('minimize');
 
  
};

const max = () => {
  if (isMax.value) {
    winOp('unmaximize');
  } else {
    winOp('maximize');
  }
  isMax.value = !isMax.value;
};

const close = () => {
  winOp('close', { closeType: props.closeType });
  emit('closeCallback');
};

const restore = () => {//还原窗口
  isTop.value = false;//取消置顶
  setAlwaysOnTop(false);//取消置顶
  if (isMax.value) {//如果最大化，则还原
    max();//还原窗口
  }
  if (isMin.value) {//如果最小化，则还原
    winOp('restore');//还原窗口
    isMin.value = false;
  }
};

onMounted(() => {
  isMax.value = false;
  isTop.value = false;
  isMin.value = false;
});
</script>

<style lang="scss" scoped>
.win-op {
  
  display: flex;
 // align-items: center;
  height: 100%;
  -webkit-app-region: no-drag;
  gap: 2px;
  padding: 0 8px;
   position: absolute;
  top: 0;
  right:-250px;
  z-index: 1000;
  div {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    color: var(--win-op-color, #666);
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 16px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      background-color: var(--win-op-hover-bg, #f0f0f0);
      color: var(--win-op-hover-color, #333);
    }
  }

  .icon-top {
    font-size: 14px;
  }

  .win-top {
    color: var(--win-op-active-color, #1890ff);
  }

  .icon-min:hover {
    color: var(--win-op-min-color, #1890ff);
  }

  .icon-max:hover,
  .icon-restore:hover {
    color: var(--win-op-max-color, #52c41a);
  }

  .icon-close:hover {
    background-color: var(--win-op-close-bg, #ff4d4f);
    color: var(--win-op-close-color, white);
  }
}

/* 黑暗模式适配 */
@media (prefers-color-scheme: dark) {
  
  .win-op {
    div {
      color: var(--win-op-dark-color, #aaa);
      
      &:hover {
        background-color: var(--win-op-dark-hover-bg, #333);
        color: var(--win-op-dark-hover-color, #eee);
      }
    }

    .icon-close:hover {
      background-color: var(--win-op-dark-close-bg, #ff4d4f);
      color: var(--win-op-dark-close-color, white);
    }
  }
}
</style>