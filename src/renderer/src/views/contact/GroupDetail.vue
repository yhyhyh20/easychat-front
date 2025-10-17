<template>
    <div>
    <ContentPanel>
        <div class="group-info-item">
            <div class="group-title">群封面：</div>
            <div class="group-value">
                <Avatar :userId="groupInfo.groupId"></Avatar>
            </div>
            <el-dropdown placement="bottom-end" trigger="click">
                <span class="el-dropdown-link">
                    <div class="iconfont icon=more"></div>
                </span>
                <template #dropdown>
                    <el-dropdown-menu v-if="groupInfo.groupOwnerId == userInfoStore.getInfo().userId">
                        <el-dropdown-item @click="editGroupInfo">修改群信息</el-dropdown-item>
                        <el-dropdown-item @click="dissolutionGroup">解散该群</el-dropdown-item>
                    </el-dropdown-menu>
                    <el-dropdown-menu v-else>
                        <el-dropdown-item @click="leaveGroup">退出该群</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
        <div class="group-info-item">
            <div class="group-title">群ID：</div>
            <div class="group-value">{{ groupInfo.groupId }}</div>
        </div>
        <div class="group-info-item">
            <div class="group-title">群名称：</div>
            <div class="group-value">{{ groupInfo.groupName }}</div>
        </div>
        <div class="group-info-item">
            <div class="group-title">群成员:</div>
            <div class="group-value">{{ groupInfo.memberCount }}</div>
        </div>
        <!-- 加入权限 -->
        <div class="group-info-item">
            <div class="group-title">加入权限：</div>
            <div class="group-value">{{
            groupInfo.joinType==0?'直接加入':'管理员同意后加入' }}</div>
        </div>
        <!-- 群公告 -->
        <div class="group-info-item notice">
            <div class="group-title">群公告：</div>
            <div class="group-value">{{ groupInfo.notice||'-' }}</div>
        </div>
        <!-- 发送消息 -->
        <div class="group-info-item">
            <div class="group-title">发送消息：</div>
            <div class="group-value">
                <el-button type="primary" @click="sendMessage">发送消息</el-button>
            </div>
        </div>

    </ContentPanel>
    <GroupEditDialog ref="groupEditDiaLogRef" @reloadGroupInfo="getGroupInfo"></GroupEditDialog>
</div>
</template>

<script setup>
import { ref, reactive, getCurrentInstance, nextTick } from 'vue'
const { proxy } = getCurrentInstance()
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

import GroupEditDialog from './GroupEditDialog.vue'

import { useUserinfoStore } from '@/stores/UserinfoStore'
import { useContactStateStore } from '@/stores/ContactStateStore' // 修正导入语法
const userInfoStore = useUserinfoStore()
const contactStateStore = useContactStateStore() // 修正实例化

const groupInfo = ref({})
const groupId = ref(route.params.groupId || '') // 从路由获取群组ID
const groupEditDiaLogRef=ref()

// 添加事件处理函数
const editGroupInfo = () => {
    groupEditDiaLogRef.value.show(groupInfo.value)
}

const dissolutionGroup = () => {
    proxy.Confirm({
        message: '确定要删除群组？删除后将无法恢复！',
        okfun: async () => {
            contactStateStore.setContactReload(null);
            let result = await proxy.Request({
                url: proxy.Api.dissolutionGroup,
                params: {
                    groupId: groupInfo.value.groupId
                }
            });           
            if (!result) {
                return;
            }          
            proxy.Message.success('解散成功');
            // 刷新我的群组列表
            contactStateStore.setContactReload('DISSOLUTION_GROUP');
        }
    });
};

const leaveGroup = () => {
    proxy.Confirm({
        message: '确定要退出群组吗',
        okfun: async () => {
            contactStateStore.setContactReload(null);
            let result = await proxy.Request({
                url: proxy.Api.leaveGroup,
                params: {
                    groupId: groupInfo.value.groupId
                }
            });           
            if (!result) {
                return;
            }          
            proxy.Message.success('退出成功');
            // 刷新我的群组列表
            contactStateStore.setContactReload('LEAVE_GROUP');
        }
    });
}

const getGroupInfo = async() => {
    let result = await proxy.Request({
        url: proxy.Api.getGroupInfo,
        params: {
            groupId: groupId.value
        }
    })
    if (!result) {
       return 
    }
    groupInfo.value = result.data
}

const sendMessage = () => {
    router.push({ 
        path: '/chat',
     query: { chatId:groupInfo.value.groupId,
        timestamp:new Date().getTime() } })
}
const show=(data)=>{
    dialogConfig.value.show=true// 显示对话框
    nextTick(()=>{// 等待DOM更新完成后再调用方法
        groupEditRef.value.show(data)//  显示对话框
    })
}
defineExpose({
    show
})
</script>

<style lang="scss" scoped>
.group-info-item {
    display: flex;
    margin: 15px 0px;
    align-items: center;
    .group-title {
        width: 100px;
        text-align: right;
    }
    .group-value {
        flex: 1;
    }
    .notice {
        align-items: flex-start;
    }
}
</style>