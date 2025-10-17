import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
//import  Api  from '@/utils/Api' // 导入你的Api和Request

export const useLoginStore = defineStore('login', () => {
  // 状态
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))
  const loading = ref(false)
  const error = ref(null)

  // getters
  const isLoggedIn = computed(() => !!token.value)
  const getUserName = computed(() => userInfo.value.nickName || '')

  // actions
  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const clearAuth = () => {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

 
 

  return {
    token,
    userInfo,
    loading,
    error,
    isLoggedIn,
    getUserName,
    setToken,
    setUserInfo,
    clearAuth,
    // userLogin,
    // userRegister,
    // getCaptcha,
    // tryAutoLogin
  }
})