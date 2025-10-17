<template>
    <layout>
        <template #left-content>
            <div class="drag-panel"></div>
            <div class="top-search">
                <el-input clearable placeholder="搜索" v-model="searchKey" size="small" @keyup="search">
                    <template #suffix>
                        <span class="iconfont icon-search"></span>
                    </template>
                </el-input>
            </div>
            <div class="chat-session-list">
                <template v-for="item in chatSessionList" :key="item.contactId">
                    <ChatSession :data="item" @click="chatSessionClickHander(item)" @contextmenu.stop="onContextMenu(item,$event)" />
                </template>
            </div>
        </template>
      <template #right-content>
        <div class="title-panel drag" v-if="Object.keys(currentChatSession).length > 0">
            <div class="title">
            <span>{{ currentChatSession.contactName }}</span>
            <span v-if="currentChatSession.contactType == 1">({{currentChatSession.memberCount}})</span>

            </div>
        </div>
        <div
            v-if="currentChatSession.contactType == 1"
            class="iconfont icon-more no-drag"
            @click="showGroupDetail"
        ></div>
        <div class="chat-panel" v-show="Object.keys(currentChatSession).length > 0">
            <div class="message-panel" id="message-panel">
            <div
                class="message-item"
                v-for="(data) in messageList" :key="data.messageId"
                :id="'message' + data.messageId" 
            >
                {{ data.messageContent }}
                </div>
              </div>
              <MessageSend :currentChatSession="currentChatSession"></MessageSend>

            </div>
       </template>
    </layout>
</template>

<script setup>
import MessageSend from './MessageSend.vue'
import ContextMenu from '@imengyu/vue3-context-menu'
import '@imengyu/vue3-context-menu/lib/vue3-context-menu.css'
import ChatSession from './ChatSession.vue'
import { ref, reactive, getCurrentInstance, nextTick, onMounted, onUnmounted } from 'vue'
const { proxy } = getCurrentInstance()
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
const searchKey=ref("");
const search = () => {}  // ✅ 正确写法

const chatSessionList=ref([])
//

const loadChatSession=async()=>{
  window.ipcRenderer.send("loadSessionData");
}

// 会话排序
const sortChatSessionList = (dataList) => {
    dataList.sort((a, b) => {// 先按置顶排序，再按最后接收时间排序
        // topTypeResult为负数，a在前面；topTypeResult为正数，b在前面；topTypeResult为0，a和b位置不变
        const topTypeResult = b['topType'] - a['topType'];
        //如果topTypeResult为0，说明a和b都是置顶会话，需要按lastReceiveTime排序
        if (topTypeResult == 0) {
            return b['lastReceiveTime'] - a['lastReceiveTime'];
        }
        return topTypeResult;
    });
};

//删除会话
const delChatSessionList=(contactId)=>{
    chatSessionList.value=chatSessionList.value.filter(item=>item.contactId!=contactId);
}

//当前选中的会话
const currentChatSession=ref({});// 当前选中的会话
const messageCountInfo={
    totalPage:0,
    pageNo:0,
    maxMessageId:null,
    noData:false
}

//单击会话
const messageList=ref([]);//当前会话的消息列表
const chatSessionClickHander=(item)=>{
  currentChatSession.value=Object.assign({},item);
  console.log("currentChatSession.value,当前选中的会话",currentChatSession.value)
  messageList.value=[];

  messageCountInfo.noData=false;
  messageCountInfo.pageNo=0;
  messageCountInfo.maxMessageId=null;
  messageCountInfo.totalPage=1;

  loadChatMessage();
  //设置选中session
  setSessionSelect({contactId:item.contactId,sessionId:item.sessionId})
}
const setSessionSelect=({contactId,sessionId})=>{
    window.ipcRenderer.send('setSessionSelect',{
        contactId,
        sessionId
    })
}

const loadChatMessage=async()=>{

    if(messageCountInfo.noData){
        console.log("没有更多数据了");
        return;
    }

    messageCountInfo.pageNo++;
    window.ipcRenderer.send("loadChatMessage",{
        contactId:currentChatSession.value.contactId,
        pageNo:messageCountInfo.pageNo,
        maxMessageId:messageCountInfo.maxMessageId
    })
}

const onRecivemessage=()=>{
    window.ipcRenderer.on("reciveMessage",(e,message)=>{
        console.log("收到消息",message)
    })
 
}

const onLoadSessionData=()=>{
    window.ipcRenderer.on("loadSessionDataCallback",(e,dataList)=>{
        sortChatSessionList(dataList);// 会话排序
        chatSessionList.value=dataList;
      //  console.log("会话列表",dataList)
    })
}

const onLoadChatMessage = () => {
    console.log("3")
    window.ipcRenderer.on('loadChatMessageCallback', (e, {dataList, pageTotal, pageNo}) => {
        if (pageNo == pageTotal) {// 没有数据了
            messageCountInfo.noData = true;
        }
        dataList.sort((a, b) => {// 按消息id排序
            return a.messageId - b.messageId;
        });
        messageList.value = dataList.concat(messageList.value);// 新消息在数组前面
        messageCountInfo.pageNo = pageNo;
        messageCountInfo.pageTotal = pageTotal;
        if (pageNo == 1) {
            messageCountInfo.maxMessageId = dataList.length > 0 ? dataList[dataList.length - 1].messageId : null;
            // TODO 滚动条滚动到最底部
        }
    });
};


onMounted(()=>{
    onRecivemessage();
    onLoadSessionData();
    loadChatSession();
    onLoadChatMessage();
})

onUnmounted(()=>{
    window.ipcRenderer.removeAllListeners("reciveMessage");
    window.ipcRenderer.removeAllListeners("loadSessionDataCallback");
    window.ipcRenderer.removeAllListeners("loadChatMessage");
})

//右键菜单
const setTop=(data)=>{
    data.topType=data.topType==0?1:0;
    sortChatSessionList(chatSessionList.value);
    window.ipcRenderer.send("topChatSession",{
        contactId:data.contactId,
        topType:data.topType
    })
}
const delChatSession=(contactId)=>{
    delChatSessionList(contactId);
    currentChatSession.value={};
    window.ipcRenderer.send("delChatSession",contactId)
}
const onContextMenu = (data, e) => {
    ContextMenu.showContextMenu({
        x: e.x,
        y: e.y,
        items: [
            {
                label: data.topType == 0 ? '置顶' : '取消置顶',
                onClick: () => {   
                    setTop(data)
                 }
            },
            {
                label: '删除聊天',
                onClick: () => {
                    proxy.Confirm({
                        title: '删除确认',
                        message: `确定要删除聊天【${data.contactName}】吗？`,
                        okFun: () => {
                            delChatSession(data.contactId)

                        },
                    });
                }
            }
        ]
    });
};
</script>

<style lang="scss" scoped>
// .drag-panel {
//     height: 25px;
//     background: #f7f7f7;
// }

.top-search {
    padding: 0px 10px 9px 10px;
    background: #f7f7f7;
    display: flex;
    align-items: center;
    .iconfont {
        font-size: 12px;
    }
}

.chat-session-list {
    height: calc(100vh - 62px);
    overflow: hidden;
    border-top: 1px solid #ddd;
    &:hover {
        overflow: auto;
    }
}

.search-list {
    height: calc(100vh - 62px);
    background: #f7f7f7;
    overflow: hidden;
    &:hover {
        overflow: auto;
    }
}

.title-panel {
    display: flex;
    align-items: center;
    .title {
        height: 30px;
        line-height: 20px;
        padding-left: 10px;
        font-size: 18px;
        color: #000000;
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
}

.icon-more {
    position: absolute;
    z-index: 1;
    top: 30px;
    right: 3px;
    width: 20px;
    font-size: 20px;
    margin-right: 5px;
    cursor: pointer;
}

.chat-panel {
    border-top: 1px solid #ddd;

    .message-panel {
        padding: 10px 30px 0px 30px;
        height: calc(100vh - 210px - 70px);
        overflow-y: auto;
        .message-item {
            margin-bottom: 15px;
            text-align: center;
        }
    }
}
</style>