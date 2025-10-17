import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from './router'
import * as Pinia from 'pinia'
import './assets/cust-elementplus.scss'
import "./assets/icon/iconfont.css"
import "./assets/base.scss"

import Utils from './utils/Utils.js'
import Verify from './utils/Verify.js'
import Request from './utils/Request.js'
import Message from './utils/Message.js'
import Api from '@/utils/Api.js'
import Confirm from './utils/Confirm.js'

import Layout from './components/Layout.vue'
import DiaLog from './components/DiaLog.vue'
import WinOp from './components/WinOp.vue'
import ContentPanel from '@/components/ContentPanel.vue'
import Blank from './components/Blank.vue'
import UserBaseInfo from './components/UserBaseInfo.vue'
import ShowLocalImage from './components/ShowLocalImage.vue'
import Avatar from './components/Avatar.vue'
import AvatarUpload from './components/AvatarUpload.vue'

// if (process.env.NODE_ENV === 'development') {
//     import('./utils/mock').then((module) => {
//       console.log('Mock 已启用')
//     })
// }
const app = createApp(App)
app.use(router)
app.use(ElementPlus)
app.use(Pinia.createPinia())

app.component('WinOp',WinOp)
app.component('DiaLog',DiaLog)
app.component('Avatar',Avatar)
app.component('UserBaseInfo',UserBaseInfo)
app.component('Layout',Layout)
app.component('AvatarUpload',AvatarUpload)
app.component('Blank',Blank)
app.component('ContentPanel',ContentPanel)
app.component('ShowLocalImage',ShowLocalImage)
//全局变量
app.config.globalProperties.Request=Request;
app.config.globalProperties.Api=Api.Api;
app.config.globalProperties.Message=Message;
app.config.globalProperties.Utils=Utils;
app.config.globalProperties.Verify=Verify;
app.config.globalProperties.Confirm=Confirm;

app.mount('#app')