import axios from 'axios'
import {ref} from 'vue'
import { ElLoading } from 'element-plus'
import Message from '../utils/Message'
import VueCookies from 'vue-cookies'


import { useLoginStore } from "@/stores/loginStore"

const contentTypeForm = 'application/x-www-form-urlencoded;charset=UTF-8'
const contentTypeJson = 'application/json'
const responseTypeJson = 'json'
let loading = null;
const getCsrfToken = () => {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
    return match ? decodeURIComponent(match[1]) : null
  }
const instance = axios.create({//设置环境
    withCredentials: true,
    baseURL: (import.meta.env.PROD ? Api.proDomain : '')+ '/api',//请求地址
    xsrfCookieName: 'XSRF-TOKEN', // Spring Security默认的CSRF cookie名称
    xsrfHeaderName: 'X-XSRF-TOKEN' // Spring Security默认的CSRF头名称
  //  timeout: 10 * 1000,
});



//请求前拦截器
instance.interceptors.request.use(//在提交请求后，防止用户重复提交，设置请求拦截器
    (config) => {
        // if (config.showLoading) {//
        //     loading = ElLoading.service({//防重复提交，进行加载
        //         lock: true,
        //         text: '加载中......',
        //         background: 'rgba(0, 0, 0, 0.7)',
        //     });
        // }
        // console.log('request-37',config)
        const csrfToken = getCsrfToken();
        if (csrfToken) {
          config.headers['X-XSRF-TOKEN'] = csrfToken;
        }
        
        // 确保跨域凭证
        config.withCredentials = true;
        return config;
    },
    (error) => {
        if (error.config.showLoading && loading) {//如果请求失败，关闭loading
            loading.close();
        }
        Message.error("请求发送失败");
        return Promise.reject("请求发送失败");
    }
);
//请求后拦截器
instance.interceptors.response.use(//
    //mock截取

    (response) => {
        const { showLoading, errorCallback, showError = true, responseType } = response.config;
        if (showLoading && loading) {
            loading.close()//关闭loading不再加载
        }
        const responseData = response.data;
        if (responseType == "arraybuffer" || responseType == "blob") {//如果是二进制流，直接返回
            return responseData;
        }
        //正常请求
        if (responseData.code == 200) {
            return responseData;
        } else if (responseData.code == 901) {//登录超时
          setTimeout(() => {
             window.ipcRenderer.send('reLogin') 
          },2000);
          return Promise.reject({showError:true,msg:"登录超时"})
        } else {
            //其他错误
            if (errorCallback) {
                errorCallback(responseData);
            }
            return Promise.reject({ showError: showError, msg: responseData.info });
        }
    },
    (error) => {
        console.log('request-85',error)
        if (error.config.showLoading && loading) {
            loading.close();
        }
        return Promise.reject({ showError: true, msg: "网络异常" })
    }
);

const request = (config) => {
    // console.log('config',config)
    const { url, params, dataType, showLoading = true, responseType = responseTypeJson, showError = true } = config;
    // console.log('params',params)
   
  // 根据类型准备数据和Content-Type
  let contentType = contentTypeForm
  let requestData = null
  
    //  if (dataType === 'json') {
    //     contentType = contentTypeJson
    //     requestData = JSON.stringify(params)
    // } 
    // else
    //  {
        const urlParams = new URLSearchParams()
        for (let key in params) {
            urlParams.append(key, params[key] ?? "")
        }
        requestData = urlParams
    //  }
    //  requestData = JSON.stringify(params);

    
    const token =localStorage.getItem('token');//获取token
  
    let headers = {
        'Content-Type': contentType,
        'X-Requested-With': 'XMLHttpRequest',
        "token": token
    }
    // console.log(formData)
    
    return instance.post(url, requestData, {//post请求
        // onUploadProgress: (event) => {
        //     if (config.uploadProgressCallback) {
        //         config.uploadProgressCallback(event);
        //     }
        // },
        responseType: responseType,
        headers: headers,
        showLoading: showLoading,
        errorCallback: config.errorCallback,
        showError: showError,
    }).catch(error => {
        console.log('request-138',error)
        if (error.showError) {
            Message.error(error.msg);
           
        }
        return null;
    });
};

export default request;
