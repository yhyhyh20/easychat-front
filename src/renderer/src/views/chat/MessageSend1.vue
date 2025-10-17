<template>
  <div class="chat-container">
    <!-- 聊天记录 -->
    <div class="chat-content" ref="chatContent">
      <div v-for="(msg, index) in messages" :key="index" class="chat-message">
        {{ msg }}
      </div>
    </div>

    <!-- 输入框 -->
    <div class="send-panel">
      <div class="toolbar">
        <div class="iconfont icon-emoji"></div>
        <div class="iconfont icon-folder"></div>
      </div>
      <div class="input-area">
        <el-input
          rows="3"
          v-model="msgContent"
          type="textarea"
          resize="none"
          maxlength="500"
          show-word-limit
          :input-style="{ background: '#f5f5f5', border: 'none' }"
          @keydown.enter="sendMessage"
        />
      </div>
      <div class="send-btn-panel">
        <span class="send-btn" @click="sendMessage">发送(S)</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from "vue";

const messages = ref([]);
const msgContent = ref("");

const sendMessage = () => {
  if (!msgContent.value.trim()) return;
  messages.value.push(msgContent.value);
  msgContent.value = "";
  nextTick(() => {
    const chatContent = document.querySelector(".chat-content");
    chatContent.scrollTop = chatContent.scrollHeight;
  });
};
</script>

<style scoped lang="scss">
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%; /* 父级要设置一个具体高度，例如100vh */
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background: #fff;
}

.chat-message {
  margin-bottom: 8px;
  padding: 6px 10px;
  background: #f0f0f0;
  border-radius: 6px;
  max-width: 60%;
}

.send-panel {
  border-top: 1px solid #ddd;
  background: #fafafa;
  padding: 5px 0;

  .toolbar {
    display: flex;
    align-items: center;
    padding-left: 10px;
    .iconfont {
      font-size: 20px;
      margin-left: 10px;
      cursor: pointer;
    }
  }

  .input-area {
    padding: 0 10px;
    :deep(.el-textarea__inner) {
      box-shadow: none;
    }
  }

  .send-btn-panel {
    text-align: right;
    padding: 5px 22px;
    .send-btn {
      cursor: pointer;
      color: #407c16;
      background: #e9e9e9;
      border-radius: 5px;
      padding: 6px 20px;
      &:hover {
        background: #d2d2d2;
      }
    }
  }
}
</style>
