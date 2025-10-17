import {defineStore} from "pinia";
export const useUserinfoStore = defineStore('userinfo', {
    state: () =>{
        return {
            userinfo:{} 
        }
    },
    actions:{
        setInfo(userInfo){
            this.userinfo = userInfo;
            localStorage.setItem('userinfo', JSON.stringify(userInfo));
        },
        getInfo(){
            return this.userinfo;
        }
    }

})