
<template>
  
  
  <div class="login-panel">
    <div class="window-controls">
      <WinOp 
        :showSetTop="false" 
        :showMin="true"
        :showMax="true"
        :showClose="true"
        closeType="1"
      />
    </div>
    <div class="title drag">EasyChat</div>
    <!-- 显示加载中图片 -->
    <div v-if="showLoading" class="loading-panel">  <img src="" alt=""></div>
    <div class="login-form" v-else>
      <div class="error-msg">{{ errorMsg }}</div>
      <el-form :model="formData"  ref="formDataRef" label-width="0px" @submit.prevent>
      <!-- 邮箱输入框 -->
        <el-form-item prop="email">
          <el-input v-model.trim="formData.email" clearable placeholder="请输入邮箱" size="large">
            <!-- 图标 -->
            <template #prefix>
              <span class="iconfont icon-email"></span>
            </template>
          </el-input>
        </el-form-item>
         <!-- 昵称输入框 注册时显示 -->
         <el-form-item prop="nickName" v-if="!isLogin">
          <el-input v-model.trim="formData.nickName" clearable placeholder="请输入昵称" size="large">
            <template #prefix>
              <span class="iconfont icon-user"></span>
            </template>
          </el-input>
        </el-form-item>
        
        <!-- 密码输入框 -->
        <el-form-item prop="password">
          <el-input v-model.trim="formData.password" clearable placeholder="请输入密码" size="large" type="password">
            <template #prefix>
              <span class="iconfont icon-password"></span>
            </template>
          </el-input>
        </el-form-item>
         <!-- 再次密码输入框 -->
         <el-form-item prop="rePpassword" v-if="!isLogin"> 
          <el-input v-model.trim="formData.rePpassword" clearable placeholder="请再此输入密码" size="large" type="password">
            <template #prefix>
              <span class="iconfont icon-password"></span>
            </template>
          </el-input>
        </el-form-item>
        <!-- 请输入验证码 -->
        <el-form-item prop="captcha">
          <el-input v-model.trim="formData.captcha" clearable placeholder="请输入验证码" size="large">
            <template #prefix>
              <span class="iconfont icon-captcha"></span>
            </template>
            <template #suffix>
              <el-button size="large" type="primary" @click="getCaptcha">获取验证码</el-button>
            </template>      
          </el-input>
          <img @click="changeCheckCode(0)" :src="checkCodeUrl" alt="" class="checkCode">
        </el-form-item>
        <!-- 登录按钮 -->
        <el-form-item>
          <el-button type="primary" size="large" class="login-btn" @click="submit">{{isLogin?'登录':'注册'}}</el-button>
        </el-form-item>
        <!-- 注册登入切换按钮 -->
        <el-form-item>
          <el-button type="primary" size="large" class="changeOpType" @click="changeOpType">{{isLogin?'没有账号?':'已有账号'}}</el-button>
        </el-form-item>
      </el-form>      
  </div>
</div>

  
</template>

<script setup>
import {md5} from 'js-md5'
import {useRouter,useRoute} from 'vue-router'
import { useUserinfoStore } from '../stores/UserinfoStore'
import {ref,reactive,getCurrentInstance,nextTick, onMounted} from 'vue'
const {proxy} = getCurrentInstance()//获取实例
const formData=ref({})//表单数据
const formDataRef=ref(null)//表单ref
const errorMsg=ref(null)//错误信息
const isLogin=ref(true)//是否为登录状态
const showLoading=ref(false)//是否显示加载中
const userInfoStore=useUserinfoStore()//用户信息
const router=useRouter()//路由
const route=useRoute()

const changeOpType=()=>{//切换登录注册
  
  window.ipcRenderer.send('loginOrRegister',!isLogin.value)
  isLogin.value=!isLogin.value
  nextTick(()=>{
 //  formData.value.resetFields()
   formData.value={}
   cleanVerify()
  })
}
//获取验证码
const checkCodeUrl=ref(null)
const getCaptcha=async()=>{

  let result=await proxy.Request({
    url:proxy.Api.checkCode,
  })
  if(!result){
    return 
  }
  checkCodeUrl.value=result.data.checkCode
  localStorage.setItem('checkCodekey',result.data.checkCodeKey)
}
const changeCheckCode=(type)=>{//刷新验证码
  if(type==0){//刷新验证码
    checkCodeUrl.value=null
  }
  getCaptcha()
}

//
const submit=async()=>{//提交表单
  cleanVerify()
  //校验
  // if(!checkValue('checkEmail',formData.value.email,'请输入正确的邮箱格式')){
  //   return
  // }
  // if(!isLogin.value && !checkValue(null,formData.value.nickName,'请输入昵称')){
  //   return
  // }
  
  // if(!checkValue('checkPassword',formData.value.password,'密码长度为8-18位')){
  //   return 
  // }
  // if(!isLogin.value && formData.value.password!==formData.value.rePpassword){
  //   errorMsg.value='两次密码不一致'
  //   return
  // }
  // if(!checkValue(null,formData.value.captcha,'请输入正确的验证码')){
  //   return 
  // }
  // if(isLogin.value){showLoading.value=true}
  let result=await proxy.Request({//
   url: isLogin.value ? proxy.Api.login : proxy.Api.register,//判断是否为登录
  //  showLoading:isLogin.value?false :true,//是否显示加载中
    showError: true,//是否显示错误信息
    params:{
      email:formData.value.email,
      password:formData.value.password,
    //  password:isLogin.value?md5(formData.value.password):formData.value.password,
      checkCode:formData.value.captcha,//验证码
      nickname:formData.value.nickName,//昵称
       checkCodeKey:localStorage.getItem('checkCodekey'),//验证码key
    },//参数
    errorCallBack:(res)=>{//错误回调
      showLoading.value=false//隐藏加载中
      errorMsg.value=res.info//错误信息
      changeCheckCode(1) }//刷新验证码
  })
 
  if(!result){//请求失败
    return
  }
  if(isLogin.value){//登录成功
    userInfoStore.setInfo(result.data)//设置用户信息
    // console.log(result.data.token)
    localStorage.setItem('token',result.data.token)//设置token

    router.push('/main')
    console.log('登录成功',result.data)
    const screenWidth=window.screen.width//获取屏幕宽度
    const screenHeight=window.screen.height//获取屏幕高度
    window.ipcRenderer.send("openChat",{//打开聊天窗口
      email:formData.value.email,
      token:result.data.token,
      userId:result.data.userId,
      nickName:result.data.nickName,
      admin:result.data.admin,
      screenWidth:screenWidth,
      screenHeight:screenHeight,
    })
    window.ipcRenderer.send('setLocalStore',{//设置本地存储
      key:'devWsDomain',
      val:proxy.Api.devWsDomain
    })
     window.ipcRenderer.send('getLocalStore',"devWsDomain")//获取本地存储
  }else{//注册成功
    proxy.Message.success('注册成功')
    changeOpType()//切换登录
  }
}

//清除错误信息
const cleanVerify=()=>{
  errorMsg.value=null
}
//校验规则
const checkValue=(type,value,msg)=>{
  if(proxy.Utils.isEmpty(value)){
    errorMsg.value=msg
    return false
  }
  if(type&&!proxy.Verify[type](value)){
    errorMsg.value=msg
    return false
  }
  return true
}
// console.log(proxy.Api.prodDomain)
const init = () => {
    window.ipcRenderer.send('setLocalStore', { key: 'prodDomain', val: proxy.Api.prodDomain })
    window.ipcRenderer.send('setLocalStore', { key: 'devDomain', val: proxy.Api.devDomain })
    window.ipcRenderer.send('setLocalStore', { key: 'prodWsDomain', val: proxy.Api.prodWsDomain })
    window.ipcRenderer.send('setLocalStore', { key: 'devWsDomain', val: proxy.Api.devWsDomain })
}
onMounted(()=>{
  init();
})



</script>


<style lang="scss" scoped>
@media (max-width: 480px) {
  .window-controls {
    top: 8px;
    right: 8px;
    transform: scale(0.9);
  }
}

.login-panel {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: "";
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%);
    animation: gradientRotate 15s infinite linear;
    z-index: 0;
  }

  .title {
    font-size: 24px; /* 缩小1/3 (32px → 24px) */
    font-weight: bold;
    color: #409EFF;
    margin-bottom: 30px; /* 缩小1/3 (40px → 30px) */
    text-align: center;
    position: relative;
    z-index: 1;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .login-form {
    width: 300px; /* 缩小1/3 (400px → 300px) */
    padding: 30px; /* 缩小1/3 (40px → 30px) */
    background-color: white;
    border-radius: 8px; /* 稍微减小圆角 */
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    position: relative;
    z-index: 1;
    
    .error-msg {
      color: #f56c6c;
      margin-bottom: 15px; /* 缩小1/3 (20px → 15px) */
      text-align: center;
      min-height: 18px; /* 缩小1/3 (24px → 18px) */
      font-size: 12px; /* 适当减小字体 */
    }

    :deep(.el-form-item) {
      margin-bottom: 22px; /* 缩小1/3 (30px → 22px) */
      
      &:last-child {
        margin-bottom: 0;
      }
    }

    :deep(.el-input) {
      font-size: 13px; /* 减小输入文字大小 */
      
      .el-input__wrapper {
        padding: 0 11px; /* 缩小1/3 (15px → 11px) */
        box-shadow: 0 0 0 1px #dcdfe6;
        transition: all 0.3s;
        
        &:hover {
          box-shadow: 0 0 0 1px #c0c4cc;
        }
        
        &.is-focus {
          box-shadow: 0 0 0 1px #409EFF;
        }
      }
      
      .el-input__prefix {
        display: flex;
        align-items: center;
        margin-right: 8px; /* 缩小1/3 (10px → 8px) */
        
        .iconfont {
          font-size: 14px; /* 缩小1/3 (18px → 14px) */
          color: #c0c4cc;
        }
      }
    }

    .login-btn, .register-btn {
      font-size: 13px; /* 按钮文字缩小 */
      padding: 8px 15px; /* 按钮内边距缩小 */
    }

    .login-btn {
      width: 100%;
      margin-top: 8px; /* 缩小1/3 (10px → 8px) */
      letter-spacing: 1px; /* 缩小字间距 */
      font-weight: bold;
      background: linear-gradient(90deg, #409EFF, #64b5ff);
      border: none;
      transition: all 0.3s;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
      }
    }

    .register-btn {
      width: 100%;
      margin-top: 8px; /* 缩小1/3 (10px → 8px) */
      letter-spacing: 1px; /* 缩小字间距 */
      background: transparent;
      color: #409EFF;
      border: 1px solid #409EFF;
      transition: all 0.3s;
      
      &:hover {
        background-color: rgba(64, 158, 255, 0.1);
        transform: translateY(-2px);
      }
    }
  }
}

@keyframes gradientRotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>