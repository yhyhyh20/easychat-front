import { app, shell, BrowserWindow,ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import store from './store.js'
import {initWs} from './wsClient.js'
import { addUserSetting } from './db/UserSettingModel.js'
import { selectUserSessionList,delChatSession,topChatSession,updateSessionInfo4Message,readAll } from './db/ChatSessionUserModel.js'

import { saveMessageBatch,selectMessageList,saveMessage } from './db/ChatMessageModel.js'


const NODE_ENV = process.env.NODE_ENV


const onLoginOrRegister=(callback)=>{//登录注册回调函数
   
    ipcMain.on('loginOrRegister', (event, arg) => {//监听登录注册事件
        
        callback(arg)
    
})}
const onLoginSuccess=(callback)=>{//登录成功回调函数

    ipcMain.on('openChat', (e, config) => {//监听登录成功事件
        console.log('登录成功token',config.token);

        store.initUserId(config.userId);
        store.setUserData('token',config.token);
        //TOOO增加用户配置
        addUserSetting(config.userId,config.email);//
        callback(config)
        initWs(config,e.sender);

        //TOOO初始化ws连接
    })
}
const winTitleOp=(callback)=>{
    ipcMain.on('winTitleOp', (event, arg) => {//监听登录成功事件       
        callback(event,arg)
    })
}
const onSetLocalStore=()=>{
    ipcMain.on('setLocalStore', (e,{key,val}) => {//监听登录成功事件
        //参数名与login所传入的参数名一致
        store.setData(key,val);//设置本地存储
        console.log(store.getData(key));
    })
}
const onGetLocalStore=()=>{
    ipcMain.on('getLocalStore', (e,key) => {//监听登录成功事件
        e.sender.send("getLocalStoreCallback",store.getData(key));//获取本地存储
    })
}

const onLoadSessionData=()=>{
    ipcMain.on('loadSessionData',async (e) => {//监听登录成功事件
        const result =await selectUserSessionList();
        // const dataList=[];
         console.log('查询返回ipc57',result);

        e.sender.send("loadSessionDataCallback",result);//获取本地存储
    })
}
const onDelChatSession=()=>{
    ipcMain.on('delChatSession', (e,contactId) => {//监听登录成功事件
     delChatSession(contactId);

    })
}
const onTopChatSession=()=>{
    ipcMain.on('topChatSession', (e,{contactId,topType}) => {//监听登录成功事件
     topChatSession(contactId,topType);

    })
}
const onLoadChatMessage = () => {
    ipcMain.on("loadChatMessage", async (e, data) => {
     
        const result = await selectMessageList(data);
           console.log('查询返回ipc78',result);
        e.sender.send("loadChatMessageCallback", result);//返回消息列表
    });
};

const onSetSessionSelect=()=>{
    ipcMain.on('setSessionSelect', async(e,{contactId,sessionId}) => {//监听登录成功事件
      if(sessionId){
        store.setUserData('currentSessionId',sessionId);
        readAll(contactId);
      }else{
        store.deleteUserData(
        "currentSessionId"
        )
      }
    })//39
}

const onAddLocalMessage=()=>{
    ipcMain.on('addLocalMessage', async (e, data) => {

       await saveMessage(data);
       //保存文件
       //更新session
       data.lastReceiveTime=data.sendTime;
       //更新会话
        await updateSessionInfo4Message(store.getUserData("currentSessionId"),data);
        e.sender.send("addLocalCallback",{status:1,messageId:data.messageId});

    })
}


export{
    onLoginOrRegister
    ,onLoginSuccess,
    winTitleOp,
    onSetLocalStore,
    onGetLocalStore,
    onLoadSessionData,
    onDelChatSession,
    onTopChatSession,
    onLoadChatMessage,
    onAddLocalMessage,
    onSetSessionSelect,


}