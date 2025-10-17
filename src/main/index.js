import { app, shell, BrowserWindow,ipcMain,Menu,Tray } from 'electron'
import {onLoadSessionData,onLoginOrRegister,onLoginSuccess,onRegisterSuccess,winTitleOp,onSetLocalStore,onGetLocalStore
  ,onDelChatSession,onTopChatSession,onLoadChatMessage,onAddLocalMessage,onSetSessionSelect,
} from './ipc.js'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
const NODE_ENV = process.env.NODE_ENV

import {createTable} from './db/ADB.js'

const login_width=400;
const login_height=460;
const register_height=500;


function createWindow() {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    
    icon: icon, //设置窗口的图标
    width: login_width,
    height: login_height,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    resizable: false,
    frame:false,
    transparent: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: false,
    }
  })

  
    //打开控制台
    if (NODE_ENV === 'development') {
      mainWindow.webContents.openDevTools();
    }

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    mainWindow.setTitle("aa")//设置标题
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))

  }
  //托盘
  const tray = new Tray(icon);
  const contextMenu=[
    {
      label:'退出easychat',click:function(){
        app.exit();
      }
    }
  ]
  const menu=Menu.buildFromTemplate(contextMenu);//创建菜单
  tray.setToolTip('EasyChat');//设置托盘提示
  tray.setContextMenu(menu);//设置托盘菜单
  tray.on('click',()=>{//点击托盘
    mainWindow.setSkipTaskbar(false);
    mainWindow.show();

  })
  //监听 登录注册事件
  onLoginOrRegister((arg)=>{//登录注册回调函数
    mainWindow.setResizable(true);//设置窗口可拉伸
     if(arg){//调整窗口
       mainWindow.setSize(login_width,login_height);
     }else{
       mainWindow.setSize(login_width,register_height);
     }
     mainWindow.setResizable(false);//设置窗口不可拉伸
   })
   onLoginSuccess((config)=>{//登录成功回调函数
    mainWindow.setResizable(true);//设置窗口可拉伸
    mainWindow.setSize(650,500);
    mainWindow.center();//居中
    mainWindow.setMaximizable(true);//设置窗口最大化
    mainWindow.setMinimumSize(600,400);//最小窗口大小
    
    //TOOO增加用户配置
    if(config.admin){}
    contextMenu.unshift({
      label:'用户:'+config.nickName,click:function(){

      }
    })
    tray.setContextMenu(Menu.buildFromTemplate(contextMenu));//设置托盘菜单
    })
    
   winTitleOp((e,{action,data})=>{//设置窗口
    const webContents = e.sender;
    const win=  BrowserWindow.fromWebContents(webContents);
    switch(action){
      case 'close':{//0是关闭,1隐藏
        if(data.closeType==0){
          win.close();
        }else{
          win.setSkipTaskbar(true);//隐藏任务栏
          win.hide();
        }
        break;
      }
      case 'minimize':{
    
        win.minimize();
        break;
      }
      case 'maximize':{
     
       win.maximize();
        break;
      }
      case 'unmaximize':{
        win.unmaximize();
        break;
      }
      case "top":{
        //console.log(data);
        win.setAlwaysOnTop(data);
        break;
      }
    }
   });
   onSetLocalStore();
   
   onGetLocalStore();

   onLoadSessionData();

   onDelChatSession();

   onTopChatSession();

   onLoadChatMessage();

   onAddLocalMessage();

   onSetSessionSelect();
   
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app"s specific main process
// code. You can also put them in separate files and require them here.
