import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import {ipcRenderer} from 'electron'
window.ipcRenderer = ipcRenderer;
// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}


// 添加窗口拖动功能
window.addEventListener('DOMContentLoaded', () => {
  const dragElement = document.querySelector('.drag')
  
  if (dragElement) {
    dragElement.style.webkitAppRegion = 'drag'
    
    // 防止按钮等可点击元素在拖动区域内无法点击
    const noDragElements = document.querySelectorAll('.no-drag')
    noDragElements.forEach(el => {
      el.style.webkitAppRegion = 'no-drag'
    })
  }
})

