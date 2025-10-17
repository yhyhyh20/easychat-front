// export default class WebSocketService {
//     constructor(url) {
//       this.url = url;
//       this.socket = null;
//       this.reconnectAttempts = 0;
//       this.maxReconnectAttempts = 5;
//       this.reconnectInterval = 3000; // 3秒重连间隔
//       this.messageListeners = [];
//       this.openListeners = [];
//       this.closeListeners = [];
//       this.errorListeners = [];
//     }
  
//     connect() {
//       if (this.socket && this.socket.readyState === WebSocket.OPEN) {
//         return;
//       }
  
//       this.socket = new WebSocket(this.url);
  
//       this.socket.onopen = (event) => {
//         console.log('WebSocket 连接成功', this.url);
//         this.reconnectAttempts = 0;
//         this.openListeners.forEach(listener => listener(event));
//       };
  
//       this.socket.onmessage = (event) => {
//         try {
//           const data = JSON.parse(event.data);
//           this.messageListeners.forEach(listener => listener(data));
//         } catch (error) {
//           console.error('WebSocket 消息解析错误:', error);
//         }
//       };
  
//       this.socket.onerror = (error) => {
//         console.error('WebSocket 错误:', error);
//         this.errorListeners.forEach(listener => listener(error));
//         this.reconnect();
//       };
  
//       this.socket.onclose = (event) => {
//         console.log('WebSocket 连接关闭', event.code, event.reason);
//         this.closeListeners.forEach(listener => listener(event));
//         if (event.code !== 1000) { // 1000 为正常关闭
//           this.reconnect();
//         }
//       };
//     }
  
//     reconnect() {
//       if (this.reconnectAttempts < this.maxReconnectAttempts) {
//         this.reconnectAttempts++;
//         console.log(`尝试重新连接 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
//         setTimeout(() => this.connect(), this.reconnectInterval);
//       } else {
//         console.error('WebSocket 重连失败，已达最大尝试次数');
//       }
//     }
  
//     disconnect() {
//       if (this.socket) {
//         this.socket.close(1000, '用户主动断开');
//         this.socket = null;
//       }
//     }
  
//     send(data) {
//       if (this.socket && this.socket.readyState === WebSocket.OPEN) {
//         const payload = typeof data === 'string' ? data : JSON.stringify(data);
//         this.socket.send(payload);
//         return true;
//       }
//       console.warn('WebSocket 未连接，消息发送失败');
//       return false;
//     }
  
//     addMessageListener(listener) {
//       this.messageListeners.push(listener);
//     }
  
//     removeMessageListener(listener) {
//       this.messageListeners = this.messageListeners.filter(l => l !== listener);
//     }
  
//     addOpenListener(listener) {
//       this.openListeners.push(listener);
//     }
  
//     addCloseListener(listener) {
//       this.closeListeners.push(listener);
//     }
  
//     addErrorListener(listener) {
//       this.errorListeners.push(listener);
//     }
//   }
  
//   // 单例模式管理全局 WebSocket
//   let globalWebSocket = null;
  
//   export function initWebSocket(url) {
//     if (!globalWebSocket) {
//       globalWebSocket = new WebSocketService(url);
//       globalWebSocket.connect();
//     }
//     return globalWebSocket;
//   }
  
//   export function getWebSocket() {
//     if (!globalWebSocket) {
//       throw new Error('WebSocket 尚未初始化');
//     }
//     return globalWebSocket;
//   }