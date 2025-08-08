const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electronAPI", {
  // App info
  getAppVersion: () => ipcRenderer.invoke("get-app-version"),

  // Window controls
  minimizeWindow: () => ipcRenderer.invoke("minimize-window"),
  maximizeWindow: () => ipcRenderer.invoke("maximize-window"),
  closeWindow: () => ipcRenderer.invoke("close-window"),

  // File operations
  exportData: (data) => ipcRenderer.invoke("export-data", data),
  importData: () => ipcRenderer.invoke("import-data"),

  // System
  openExternal: (url) => ipcRenderer.invoke("open-external", url),
  showAbout: () => ipcRenderer.invoke("show-about"),

  // Splash screen
  closeSplash: () => ipcRenderer.invoke("close-splash"),

  // Notifications
  showNotification: (title, body) =>
    ipcRenderer.invoke("show-notification", title, body),
});
