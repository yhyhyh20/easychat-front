//6.29

import WebSocket from "ws"

const NODE_ENV = process.env.NODE_ENV

import store from "./store"
import {saveOrUpdateChatSessionBatch4Init}from './db/ChatSessionUserModel'
import {saveMessageBatch} from './db/ChatMessageModel'
import {updateContactNoReadCount} from './db/UserSettingModel'

let ws = null;
let maxReConnectionTimes = null;
let wsUrl = null;
let sender = null;
let lockReconnect=false;
let needReconnect = null;
let heartBeatTimer = null;

const initWs = (config, _sender) => {
    //如果不是开发环境就是生产环境，否则就是本地
    wsUrl=`${NODE_ENV=="development"?store.getData("prodWsDomain"):store.getData("devWsDomain")}?token=${config.token}`;
    // console.log('230',wsUrl)
    sender = _sender;//发送消息的方法
    needReconnect = true;//是否需要重连
    maxReConnectionTimes = 5;//最大重连次数
    createWs();//创建websocket连接
};

const closeWs = () => {//关闭websocket连接
    needReconnect = false;//是否需要重连
    clearInterval(heartBeatTimer);//清除心跳定时器
    if (ws) {
        ws.close();
    }
};

const createWs = () => {//创建websocket连接
   if(wsUrl==null){
    return;
   }
    // 清理现有连接
    if (ws) {
        ws.removeAllListeners();
        if (ws.readyState === WebSocket.OPEN) {
            ws.close();
        }
    }
    // 创建新连接
   ws=new WebSocket(wsUrl);//创建websocket连接
   ws.onopen=function(){//连接成功
    console.log("WebSocket连接成功");

    //ws.send("heart beat");//6.29修改

    maxReConnectionTimes=5;
    lockReconnect = false;
      // 初始化心跳
        sendHeartBeat();
        heartBeatTimer = setInterval(sendHeartBeat, 5000);
   }

   //从服务器接受到信息的回调函数//6.29
//    ws = new WebSocket(wsUrl);
//    ws.onopen = function () {
//        console.log("客户端连接成功");
//        ws.send("heart beat");
//        maxReConnectionTimes = 5;
//    }
   // 从服务器接受到信息的回调函数
   ws.onmessage =async function (e) {
       console.log("收到服务器消息", e.data);
       try{
        const message=JSON.parse(e.data);
        const messageType=message.MessageType;
        switch(messageType){
            case 0://连接成功
            //保存会话信息
            await saveOrUpdateChatSessionBatch4Init(message.extendData.chatSessionList)
            //保存消息
            await saveMessageBatch(message.extendData.chatMessageList)
            //更新联系人申请数
            await updateContactNoReadCount({userId:store.getUserId(),noReadCount:message.extendData.applyCount}),
                
                //通知前端有新消息//发消息
                sender.send("reciveMessage",{messageType:message.messageType});
         
            break;
        }
        }catch(error){
            console.error("处理消息出错83",error)
        }
   ws.onclose = function () {
       console.log("关闭客户端连接重连");
      clearInterval(heartBeatTimer);
        if (needReconnect) {
            reconnect();
        }
   }
   
   ws.onerror = function () {
       console.log("连接失败了准备重连");
       clearInterval(heartBeatTimer);
        if (needReconnect) {
            reconnect();
        }
   }
 }
   const sendHeartBeat = () => {
    if (ws && ws.readyState === WebSocket.OPEN) {
        try {
            ws.send("heart beat");
        } catch (error) {
            console.error("发送心跳失败:", error);
        }
    }
    };
const reconnect = () => {
    if (!needReconnect || lockReconnect) return;

    if (maxReConnectionTimes <= 0) {
        console.log("已达最大重连次数");
        return;
    }

    lockReconnect = true;
    console.log(`准备重连，剩余次数: ${maxReConnectionTimes}`);

    setTimeout(() => {
        maxReConnectionTimes--;
        createWs();
        lockReconnect = false;
    }, 5000);
};
//    const reconnect = () => {//重连
//        if (!needReconnect) {
//            console.log("连接断开无须重连");
//            return;
//        }
//        if (ws != null)
//            ws.close()
//         if(lockReconnect){
//             return
//         }
//         lockReconnect=true;
//        if(maxReConnectionTimes>0){
//         console.log("准备重连，剩余重连次数" + maxReConnectionTimes, new Date().getTime());
//         maxReConnectionTimes--;
//         setTimeout(() => {
//             createWs();
//             lockReconnect = false;
//         }, 5000);
//         } else {
//             console.log("连接已经超时");
//         }
        
        
//         setInterval(() => {//定时器每五秒发送
//             if (ws != null && ws.readyState == 1) {
//                 console.log('发送心跳')
//                 ws.send("heart beat");

//             }
//         }, 5000);
//    }
};

export{
    initWs,
    closeWs
}