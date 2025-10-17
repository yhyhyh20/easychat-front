<template>
    <div class="send-panel">
        <div class="toolbar">
            <el-popover
                :visible="showEmojiPopover"
                trigger="click"
                placement="top"
                :teleported="false"
                @show="openPopover"
                @hide="closePopover"
                :popper-style="{
                    padding: '0px 10px 10px 10px',
                    width: '490px'
                }"
            >
                <template #default>
                    <el-tabs v-model="activeEmoji" @click.stop>
                        <el-tab-pane v-for="emoji in emojiList" :label="emoji.name" :name="emoji.name" :key="emoji.name">
                            <div class="emoji-list">
                                <div v-for="item in emoji.emojiList" :key="item" class="emoji-item" @click="sendEmoji(item)">
                                    {{ item }}
                                </div>
                            </div>
                        </el-tab-pane>

                    </el-tabs>
                </template>
                <template #reference>
                    <div class="iconfont icon-emoji" @click="showEmojiPopoverHandler"></div>
                </template>
         </el-popover>
           <el-upload
                    ref="uploadRef"
                    name="file"
                    :show-file-list="false"
                    :multiple="true"
                    :limit="fileLimit"
                    :http-request="uploadFile"
                    :on-exceed="uploadExceed"
                >
                    <div class="iconfont icon-folder"></div>
               </el-upload>
        </div>

     <div class="input-area" @drop="dropHandler" @dragover="dragOverHandler">
        <el-input
            rows="5"
            v-model="msgContent"
            type="textarea"
            resize="none"
            maxlength="500"
            show-word-limit
            spellcheck="false"
            input-style="border: none;"
            @keydown.enter="sendMessage"
            @paste="pasteFile"
        />
        </div>
        <div class="send-btn-panel">
            <el-popover
                trigger="click"
                :visible="showSendMsgPopover"
                :hide-after="1500"
                placement="top-end"
                :teleported="false"
                @show="openPopover"
                @hide="closePopover"
                :popper-style="{
                    padding: '5px',
                    'min-width': '0px',
                    width: '120px'
                }"
            >
                <template #default>
                    <span class="empty-msg">不能发送空白信息</span>
                </template>
                <template #reference>
                    <span class="send-btn" @click="sendMessage">发送(S)</span>
                </template>
            </el-popover>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from "vue"
const { proxy } = getCurrentInstance();
import {useRoute,useRouter} from 'vue-router'
import emojiList from '@/utils/Emoji'
const route=useRoute()
const router=useRouter()
import {useUserinfoStore} from '@/stores/UserinfoStore'
const userInfoStore=useUserinfoStore();

const props=defineProps({
    currentChatSession:{
        type:Object,
        default:{}

    }
})

const activeEmoji=ref('活动与旅行')

const msgContent=ref('')

const showEmojiPopover=ref(false)
const showSendMsgPopover=ref(false)
const hidePopover=()=>{
    showEmojiPopover.value=false;
    showSendMsgPopover.value=false;
}

const sendMessage=(e)=>{
    if(e.shiftKey && e.keyCode===13){//shift+enter
        return
    }
    e.preventDefault();//阻止默认事件

    const messageContent=msgContent.value.trim();//去掉空格
   if(messageContent==''){//如果为空

    showSendMsgPopover.value=true;//显示提示
    return
   }
    sendMessageDo({
        messageContent,
        messageType:2
    },
    true
    )
}
//发消息
const sendMessageDo=async(
    messageObj={
        messageContent,
        messageType,
        localFilePath,
        fileSize,
        fileName,
        filePath,
        fileType
    },
    cleanMsgContent
)=>{
    //判断文件大小
    if(messageObj.fileSize==0){
        proxy.Comfirm({
            message:`${messageObj.fileName}文件大小为0,是否发送?`,
            showCancelBtn:false
        })
        return
    }
    messageObj.sessionId=props.currentChatSession.sessionId;
    messageObj.sendUserId=userInfoStore.getInfo().sendUserId;
    let result=await proxy.Request({
        url:proxy.Api.sendMessage,
        showLoading:false,
        params:{
            messageContent:messageObj.messageContent,
            contactId:props.currentChatSession.contactId,
            messageType:messageObj.messageType,
            // localFilePath:messageObj.localFilePath,
            fileSize:messageObj.fileSize,
            fileName:messageObj.fileName,
            // filePath:messageObj.filePath,
            fileType:messageObj.fileType
        },
        showError:false,
        errorCallback:(responseData)=>{
          proxy.Confirm({
            message:responseData.info,
            okfun:()=>{
                addContact(props.currentChatSession.contactId,responseData.code)
            },
            okText:"重新申请"
          })
        },
    })
    if(!result){
        return;
    }
    if(cleanMsgContent){
        msgContent.value=''
    }
    Object.assign(messageObj,result.data);
    //更新列表
    //保存消息到本地
    window.ipcRenderer.send('addLocalMessage',messageObj)

}
//添加好友
const searchAddRef=ref()
const addContact=(contactId,code)=>{
    searchAddRef.value.show({
        contactId,
        contactType:code==902?'USER':'GROUP'
    })
}
</script>

<style lang="scss" scoped>
.emoji-list {
    .emoji-item {
        float: left;
        font-size: 23px;
        padding: 2px;
        text-align: center;
        border-radius: 3px;
        margin-left: 10px;
        margin-top: 5px;
        cursor: pointer;
        &:hover {
            background: #ddd;
        }
    }
}

.send-panel {
    height: 200px;
    border-top: 1px solid #ddd;
    .toolbar {
        height: 40px;
        display: flex;
        align-items: center;
        padding-left: 10px;
        .iconfont {
            color: #404949;
            font-size: 20px;
            margin-left: 10px;
            cursor: pointer;
        }
        :deep(.el-tabs__header) {
            margin-bottom: 0px;
        }
    }

    .input-area {
        padding: 0px 10px;
        outline: none;
        width: 100%;
        height: 115px;
        overflow: auto;
        word-wrap: break-word;
        word-break: break-all;

        :deep(.el-textarea__inner) {
            box-shadow: none;
        }
        :deep(.el-input__count) {
            background: none;
            right: 12px;
        }
    }

    .send-btn-panel {
        text-align: right;
        padding-top: 10px;
        margin-right: 22px;
        .send-btn {
            cursor: pointer;
            color: #07c160;
            background: #e9e9e9;
            border-radius: 5px;
            padding: 8px 25px;
            &:hover {
                background: #d2d2d2;
            }
        }
        .empty-msg {
            font-size: 13px;
        }
    }
}
</style>