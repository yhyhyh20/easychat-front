<template>
  <div class="layout-container">
    <div class="left-side-inner">
        <slot name="left-content"></slot>

    </div>
    <div class="right-side-inner">
        <slot name="right-content"></slot>

    </div>
  </div>
</template>

<script setup>

</script>

<style lang="scss" scoped>
.layout-container {
  // 容器基础样式
  display: flex;
  height: 100vh;  // ⭐️ 整体高度可在此调整
  width: 100%;     // ⭐️ 整体宽度可在此调整
  background: #f5f5f5;

  .left-side-inner {
    // 左侧样式
    width: 150px;  // ⭐️ 左侧宽度在此调整
    // height: 100%;
    // background: #ffffff;
    // border-right: 1px solid #e6e6e6;
    // overflow-y: auto;  // 内容超出时显示滚动条
    // padding: 12px 0;
  }

  .right-side-inner {
    // 右侧样式（主要区域）
    flex: 1;        // ⭐️ 右侧自动填充剩余空间
    min-width: 200px; // ⭐️ 右侧最小宽度可在此调整
    height: 100%;
    background: #ffffff;
    overflow-y: auto;
    padding: 24px;
    
    // 添加层级效果
    box-shadow: -2px 0 8px rgba(0, 0, 0, 0.03);
    z-index: 1;
  }
}
</style>