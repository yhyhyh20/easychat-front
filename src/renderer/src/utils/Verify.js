import { version } from "vue";

//正则表达式
const regs={
  email:/^[\w-]+(\.[\w-]+)*@[\w-]+(\.[\w-]+)+$/, //邮箱
  phone:/^1[3-9]\d{9}$/,
  password:/^[a-zA-Z0-9_-]{8,18}$/,
  version:/^\d+\.\d+\.\d+$/,
}
const verfiy=(rule,value,reg,callback)=>{
    if(value){
        if(reg.test(value)){
            callback();
        }else{
            callback(new Error(rule.message));
        }
    }else{
        callback();
    }
}
const checkPassword=(value)=>{
    return regs.password.test(value);
}
const checkPhone=(value)=>{
    return regs.phone.test(value);
}
const checkEmail=(value)=>{
    return regs.email.test(value); 
}
const checkVersion=(value)=>{
    return regs.version.test(value); 
}
const password=(rule,value,callback)=>{
    verfiy(rule,value,regs.password,callback);
}
const phone=(rule,value,callback)=>{
    verfiy(rule,value,regs.phone,callback);
}
const email=(rule,value,callback)=>{
    verfiy(rule,value,regs.email,callback);
}
const Version=(rule,value,callback)=>{
    verfiy(rule,value,regs.version,callback);
}
export default{
    Version,
    checkVersion,
    checkPassword,
    checkPhone,
    checkEmail,
    email,
    password, 
    phone
}