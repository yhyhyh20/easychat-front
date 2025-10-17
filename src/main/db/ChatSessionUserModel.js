
import {
    queryOne,
    insertOrIgnore,
    update,
    run,
    insertOrReplace,
    queryAll,
    insert,

} from "./ADB";
import store from "../store" // 假设store从此导入
// 根据contactId查询用户会话
const selectUserSessionByContactId = (contactId) => {//当前用户是否进行会话
    let sql = "select * from chat_session_user where user_id = ? and contact_id = ?";
    return queryOne(sql, [store.getUserId(), contactId]);//userid是当前用户的id
};

// 新增聊天会话
const addChatSession = (sessionInfo) => {//插入新的会话记录，如果会话记录存在则不插入
    sessionInfo.userId = store.getUserId();
    return insertOrIgnore("chat_session_user", sessionInfo);
};

// 更新聊天会话
const updateChatSession = (sessionInfo) => {//更新会话记录
    const paramData = {
        userId: store.getUserId(),
        contactId: sessionInfo.contactId
    };
    const updateInfo = Object.assign({}, sessionInfo);
   updateInfo.userId=null;
   updateInfo.contactId=null;
    return update("chat_session_user", updateInfo, paramData);
};

// 批量初始化保存或更新聊天会话
const saveOrUpdateChatSessionBatch4Init = (chatSessionList) => {//批量初始化保存或更新聊天会话
    return new Promise(async (resolve, reject) => {
        try {
            for (let i = 0; i < chatSessionList.length; i++) {
                const sessionInfo = chatSessionList[i];
                sessionInfo.status = 1;
                //是否存在会话记录
                let sessionData = await selectUserSessionByContactId(sessionInfo.contactId);
                if (sessionData) {//是则更新否则插入
                    await updateChatSession(sessionInfo);
                } else {
                    await addChatSession(sessionInfo);
                }
            }
            resolve();
        } catch (error) {
            resolve(); // 错误时仍resolve，避免阻塞流程
        }
    });
};
//更新未读数
const updateNoReadCount=async ({contactId,noReadCount})=>{//更新未读数
    let sql="update chat_session_user set no_read_count=no_read_count+? where user_id=? and contact_id=?";
    return run(sql,[noReadCount,store.getUserId(),contactId]);
}

const selectUserSessionList=()=>{
    let sql="select * from chat_session_user where user_id=? and status=1";
    return queryAll(sql,[store.getUserId()]);
}
/**
 * 删除/隐藏聊天会话
 * @param {string} contactId - 联系人/群组ID
 * @returns {Promise} 更新操作的Promise
 */
const delChatSession = (contactId) => {
    const paramData = {
        userId: store.getUserId(),
        contactId
    };    
    const sessionInfo = {
        status: 0, // 0表示已删除/隐藏
    };
    return update("chat_session_user", sessionInfo, paramData)
        .then(res => {
            console.log(`会话删除成功: ${contactId}`);
            return res;
        })
        .catch(err => {
            console.error('删除会话失败:', err);
            throw err;
        });
};
const topChatSession=(contactId,topType)=>{

  const paramData = {
    userId: store.getUserId(),
    contactId
  };    
  const sessionInfo = {
    topType, // 0表示已删除/隐藏
  };
  return update("chat_session_user", sessionInfo, paramData)
        .then(res => {
            console.log(`会话置顶成功: ${contactId}`);
            return res;
        })
        .catch(err => {
            console.error('置顶会话失败:', err);
            throw err;
        });
}

    const updateSessionInfo4Message = async (currentSessionId, { sessionId, contactName, lastMessage, lastReceiveTime, contactId, memberCount }) => {
    const params = [lastMessage, lastReceiveTime];
    let sql = "update chat_session_user set last_message=?,last_receive_time=?,status = 1";
    if (contactName) {
        sql = sql + ",contact_name = ?"
        params.push(contactName);
    }
    //成员数量
    if (memberCount != null) {
        sql = sql + ",member_count =?"
        params.push(memberCount);
    }
    //未选中当前session增加未读消息数
    if (sessionId !== currentSessionId) {
        sql = sql + ",no_read_count = no_read_count + 1";
    }
    sql = sql + " where user_id = ? and contact_id = ?";
    params.push(store.getUserId());
    params.push(contactId);
    return run(sql, params);
}
const readAll=async (contactId)=>{
    let sql="update chat_session_user set no_read_count=0 where user_id=? and contact_id=?";
    return run(sql,[store.getUserId(),contactId]);
}

export {
    selectUserSessionByContactId,
    addChatSession,
    updateChatSession,
    saveOrUpdateChatSessionBatch4Init,
    updateNoReadCount,
    selectUserSessionList,
    delChatSession,
    topChatSession,
    updateSessionInfo4Message,
    readAll,



    
};