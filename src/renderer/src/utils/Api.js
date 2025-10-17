
const Api = {
    checkCode: "/account/checkCode", // 验证码
    login: "/account/login", // 登录
    register: "/account/register", // 注册
    sendEmailCode: "/account/sendEmailCode",
    autoLogin: "/account/autoLogin",
    getUserCountInfo: "/account/getUserCountInfo",
    getSysSetting: "/account/getSysSetting", // 获取系统设置
    // 来自第二个 api 文件的备选：
    // getSysSetting: "/account/getSysSetting", // 获取系统设置

    getUserInfo: '/userInfo/getUserInfo', // 获取用户信息
    saveUserInfo: '/userInfo/saveUserInfo', // 保存用户信息
    updatePassword: '/userInfo/updatePassword', // 修改密码
    logout: '/userInfo/logout', // 退出登录

    // 群组
    saveGroup: '/group/saveGroup', // 创建群
    loadMyGroup: '/group/loadMyGroup', // 加载我的群
    getGroupInfo: '/group/getGroupInfo', // 获取群信息
    getGroupInfo4Chat: '/group/getGroupInfo4Chat', // 获取群信息
    leaveGroup: '/group/leaveGroup', // 退出群
    dissolutionGroup: '/group/dissolutionGroup', // 解散群
    addOrRemoveGroupUser: '/group/addOrRemoveGroupUser', // 添加或者移除群成员

    // 联系人/申请
    loadApply: '/contact/loadApply', // 加载申请
    dealWithApply: '/contact/dealWithApply', // 处理申请
    loadContact: '/contact/loadContact', // 获取联系人列表
    getContactInfo: '/contact/getContactInfo', // 获取联系人信息
    delContact: '/contact/delContact', // 删除联系人
    addContact2BlackList: '/contact/addContact2BlackList', // 添加联系人到黑名单
    search: '/contact/search', // 搜索联系人
    applyAdd: '/contact/applyAdd', // 申请添加
    getContactUserInfo: '/contact/getContactUserInfo', // 获取联系人信息

    // 聊天
    sendMessage: '/chat/sendMessage', // 发送消息
    uploadFile: '/chat/uploadFile', // 上传文件
    downloadFile: '/chat/downloadFile', // 下载文件

    // 管理后台相关
    loadUser: 'admin/loadUser', // 加载用户
    // loadAdminAccount: "/admin/loadUser", // 第二份文件中同功能不同命名，保留第一份
    updateUserStatus: 'admin/updateUserStatus', // 更新用户状态
    forceOffLine: 'admin/forceOffLine', // 强制下线
    // forceOffline: "/admin/forceOffline", // 第二份写法不同，注释保留
    loadGroup: 'admin/loadGroup', // 加载群
    // 群解散重复
    dissolutionGroup: 'admin/dissolutionGroup', // 解散群
    saveSysSetting: 'admin/saveSysSetting', // 保存系统设置
    getSysSetting: 'admin/getSysSetting', // 获取系统设置（重复，已上移）

    loadUpdateList: 'admin/loadUpdateList', // 加载更新列表
    saveUpdate: 'admin/saveUpdate', // 保存更新
    delUpdate: 'admin/delUpdate', // 删除更新
    postUpdate: 'admin/postUpdate', // 发布更新

    loadBeautyAccountList: 'admin/loadBeautyAccountList', // 加载美拍账号列表
    saveBeautAccount: 'admin/saveBeautAccount', // 保存美拍账号
    delBeautAccount: 'admin/delBeautAccount', // 删除美拍账号

    checkVersion: 'admin/update/checkVersion', // 检查版本

    // 以下为第二个文件中独有项，补充进来
    prodDomain: "http://127.0.0.1:5050", // 生产环境 API 地址
    devDomain: "http://127.0.0.1:5050", // 开发环境 API 地址
    prodWsDomain: "ws://127.0.0.1:5051/ws", // 生产 WebSocket 地址
    devWsDomain: "ws://127.0.0.1:5051/ws", // 开发 WebSocket 地址
};
 export default{
    Api,
  
}
