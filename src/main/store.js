const Store=require('electron-store');
const store=new Store();

let userId=null;
const initUserId=(_userId)=>{//初始化用户id
    userId=_userId;
}
const getUserId=()=>{//获取用户id
    return userId; 
}

const setData = (key, value) => { 
        store.set(key, value); 
};

const getData=(key)=>{//获取数据
    return store.get(key)
}

const setUserData = (key, value) => {
    // const fullKey = userId + key;
    // if (value === null || value === undefined) {
    //     store.delete(fullKey);
    // } else {
        store.set(userId + key, value);
    // }
};

const getUserData=(key)=>{//获取用户数据
    // return store.get(userId+key) 6.29
    return getData(userId+key);
}
const deleteUserData=(key)=>{//删除用户数据
    store.delete(userId+key)
}

export default{
    initUserId,
    getUserId,
    setData,
    getData,
    setUserData,
    getUserData,
    deleteUserData,
}