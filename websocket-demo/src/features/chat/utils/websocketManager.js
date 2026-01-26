// Управляет одним WebSocket-соединением
// Чистая функция, без зависимости от Redux или React
export class WebsocketManager {
  constructor(url, callbacks) {
    this.url = url;
    this.callbacks = callbacks; // { onOpen, onMessage, onError, onClose }
    this.socket = null;
    this.heartbeatInterval = null;
    this.isDestroyed = false;
  }

  connect() {
    if (this.isDestroyed) return;
    
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      if (!this.isDestroyed) {
        this.startHeartbeat();
        this.callbacks.onOpen?.();
      }
    };

    this.socket.onmessage = (event) => {
      if (!this.isDestroyed) {
        this.callbacks.onMessage?.(event.data);
      }
    };

    this.socket.onerror = () => {
      if (!this.isDestroyed) {
        this.callbacks.onError?.();
      }
    };

    this.socket.onclose = () => {
      if (!this.isDestroyed) {
        this.stopHeartbeat();
        this.callbacks.onClose?.();
      }
    };
  }

  send(message) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(message);
    }
  }

  startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000);
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  destroy() {
    this.isDestroyed = true;
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}