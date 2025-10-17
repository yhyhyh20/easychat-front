import {
    queryOne,
    insertOrIgnore,
    insertOrIgnoreBatch,
    queryBatch,
    insertOrReplace,
    insert,
    update,
    run
} from "./ADB";
import store from "../store"
const os=require("os")
const userDir = os.homedir(); // 获取当前用户主目录
// console.log(userDir); // 输出用户目录以供调试

// // 根据运行环境拼接数据库存储目录
// const dbFolder = userDir + (NODE_ENV === "development" ? "/easychattest/" : "/easychat/");
// const dbPath = dbFolder + "db.sqlite"; // 数据库文件完整路径（未使用）

// // 如果数据库目录不存在则创建
// if (!fs.existsSync(dbFolder)) {
//   fs.mkdirSync(dbFolder);
// }

//更新未读数
const updateContactNoReadCount = ({ userId, noReadCount }) => {
    return new Promise(async (resolve, reject) => {
        let sql = null;
        if(noReadCount===0){
            resolve();
            return;
        }
        if (noReadCount) {
            sql = "update user_setting set contact_no_read = contact_no_read+? where user_id = ?";
        } else {
            // 清空未读数
            noReadCount = 0;
            sql = "update user_setting set contact_no_read = ? where user_id = ?";
        }
        await run(sql, [noReadCount, userId]);
        resolve();
    });
};
// 
const addUserSetting = async (userId, email) => {
    // 获取当前最大的server_port并计算新的端口
    let sql = "SELECT max(server_port) server_port FROM user_setting";
    let { serverPort } = await queryOne(sql, []);
    if (serverPort == null) {
        serverPort = 10240;
    } else {
        serverPort++;
    }
    // 系统设置配置
    const sysSetting = {
        localFileFolder: userDir + "\\.easychat\\.fileStorage\\"
    };

    // 查询用户信息
    sql = "SELECT * FROM user_setting WHERE user_id = ?";
    const userInfo = await queryOne(sql, [userId]);

    let resultServerPort = null;
    let localFileFolder = sysSetting.localFileFolder + userId;

    // 根据用户是否存在执行不同操作
    if (userInfo) {
        // 更新现有用户
        await update("user_setting", { "email": email }, { "userId": userId });
        resultServerPort = userInfo.serverPort;
        localFileFolder = JSON.parse(userInfo.sysSetting).localFileFolder + userId;
    } else {
        // 插入新用户
        await insertOrIgnore("user_setting", {
            userId: userId,
            email: email,
            sysSetting: JSON.stringify(sysSetting),
            contactNoted: 0,
            serverPort: serverPort
        });
        resultServerPort = serverPort;
    }

    // 存储用户数据
    store.setUserData("localhostServerPort", resultServerPort);
    store.setUserData("localhostFileFolder", localFileFolder);
    
    // TODO 启动本地服务
};
export {
    updateContactNoReadCount,
    addUserSetting
};
