const {
  app,
  BrowserWindow,
  Menu,
  dialog,
  shell,
  ipcMain,
} = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
let splashWindow;

function createSplashWindow() {
  try {
    splashWindow = new BrowserWindow({
      width: 420,
      height: 320,
      frame: false,
      alwaysOnTop: true,
      transparent: true,
      resizable: false,
      center: true,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    splashWindow.loadFile(path.join(__dirname, "splash.html"));

    splashWindow.on("closed", () => {
      splashWindow = null;
    });
  } catch (error) {
    console.error("Error creating splash window:", error);
    // If splash fails, go directly to main window
    createMainWindow();
  }

  // Auto-close splash after 3 seconds and show main window
  setTimeout(() => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.close();
    }
    if (!mainWindow) {
      createMainWindow();
    }
  }, 3000);
}

function createMainWindow() {
  try {
    mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        webSecurity: true,
        preload: fs.existsSync(path.join(__dirname, "preload.js"))
          ? path.join(__dirname, "preload.js")
          : undefined,
      },
      icon: path.join(__dirname, "assets/icon.png"),
      title: "Myanmar Car Finance Tracker",
      show: false,
    });

    // Load the app
    const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

    if (isDev) {
      mainWindow.loadURL("http://localhost:5173");
      mainWindow.webContents.openDevTools();
    } else {
      // In production, the files are in the app.asar
      const indexPath = path.join(__dirname, "../dist/index.html");
      console.log("Loading file from:", indexPath);
      mainWindow.loadFile(indexPath);
    }

    // Debug: Log when page fails to load
    mainWindow.webContents.on(
      "did-fail-load",
      (event, errorCode, errorDescription, validatedURL) => {
        console.error("Failed to load:", validatedURL, errorDescription);
      }
    );

    // Debug: Log when page loads successfully
    mainWindow.webContents.on("did-finish-load", () => {
      console.log("Page loaded successfully");
    });

    // Show window when ready to prevent visual flash
    mainWindow.once("ready-to-show", () => {
      mainWindow.show();
    });

    mainWindow.on("closed", () => {
      mainWindow = null;
    });

    // Create menu
    const template = [
      {
        label: "File",
        submenu: [
          {
            label: "New Car",
            accelerator: "CmdOrCtrl+N",
            click: () => {
              mainWindow.webContents.send("menu-new-car");
            },
          },
          { type: "separator" },
          {
            label: "Export Data...",
            accelerator: "CmdOrCtrl+E",
            click: () => {
              mainWindow.webContents.send("menu-export-data");
            },
          },
          {
            label: "Import Data...",
            accelerator: "CmdOrCtrl+I",
            click: () => {
              mainWindow.webContents.send("menu-import-data");
            },
          },
          { type: "separator" },
          {
            label: "Exit",
            accelerator: process.platform === "darwin" ? "Cmd+Q" : "Ctrl+Q",
            click: () => {
              app.quit();
            },
          },
        ],
      },
      {
        label: "View",
        submenu: [
          { role: "reload" },
          { role: "forceReload" },
          { role: "toggleDevTools" },
          { type: "separator" },
          { role: "resetZoom" },
          { role: "zoomIn" },
          { role: "zoomOut" },
          { type: "separator" },
          { role: "togglefullscreen" },
        ],
      },
      {
        label: "Window",
        submenu: [{ role: "minimize" }, { role: "close" }],
      },
    ];

    if (process.platform === "darwin") {
      template.unshift({
        label: app.getName(),
        submenu: [
          { role: "about" },
          { type: "separator" },
          { role: "services" },
          { type: "separator" },
          { role: "hide" },
          { role: "hideOthers" },
          { role: "unhide" },
          { type: "separator" },
          { role: "quit" },
        ],
      });

      // Window menu - find the Window menu and update it
      const windowMenuIndex = template.findIndex(
        (menu) => menu.label === "Window"
      );
      if (windowMenuIndex !== -1) {
        template[windowMenuIndex].submenu = [
          { role: "close" },
          { role: "minimize" },
          { role: "zoom" },
          { type: "separator" },
          { role: "front" },
        ];
      }
    }

    // Add Help menu
    template.push({
      label: "Help",
      submenu: [
        {
          label: "About Myanmar Car Finance Tracker",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "About Myanmar Car Finance Tracker",
              message: "Myanmar Car Finance Tracker",
              detail: `Version: ${app.getVersion()}\n\nA professional car rental and transportation business management system designed for Myanmar businesses.\n\nFeatures:\n• Car fleet management\n• Income and expense tracking\n• Advanced analytics and reporting\n• Myanmar language support\n• Offline data storage\n\n© 2024 Myanmar Car Finance Tracker`,
              buttons: ["OK"],
            });
          },
        },
        { type: "separator" },
        {
          label: "Keyboard Shortcuts",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "Keyboard Shortcuts",
              message: "Keyboard Shortcuts",
              detail: `File Operations:
• Cmd/Ctrl + N: New Car
• Cmd/Ctrl + E: Export Data
• Cmd/Ctrl + I: Import Data
• Cmd/Ctrl + Q: Quit

View:
• Cmd/Ctrl + R: Reload
• Cmd/Ctrl + Shift + R: Force Reload
• Cmd/Ctrl + Shift + I: Toggle Developer Tools
• Cmd/Ctrl + 0: Reset Zoom
• Cmd/Ctrl + Plus: Zoom In
• Cmd/Ctrl + Minus: Zoom Out`,
              buttons: ["OK"],
            });
          },
        },
      ],
    });

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  } catch (error) {
    console.error("Error creating main window:", error);
    app.quit();
  }
}

// IPC Handlers
ipcMain.handle("get-app-version", () => {
  return app.getVersion();
});

ipcMain.handle("minimize-window", () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle("maximize-window", () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.handle("close-window", () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle("export-data", async (event, data) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: "Export Data",
    defaultPath: `myanmar-car-finance-backup-${
      new Date().toISOString().split("T")[0]
    }.json`,
    filters: [
      { name: "JSON Files", extensions: ["json"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (!canceled && filePath) {
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return { success: true, path: filePath };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, canceled: true };
});

ipcMain.handle("import-data", async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: "Import Data",
    filters: [
      { name: "JSON Files", extensions: ["json"] },
      { name: "All Files", extensions: ["*"] },
    ],
    properties: ["openFile"],
  });

  if (!canceled && filePaths.length > 0) {
    try {
      const data = fs.readFileSync(filePaths[0], "utf8");
      return { success: true, data: JSON.parse(data) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, canceled: true };
});

ipcMain.handle("open-external", (event, url) => {
  shell.openExternal(url);
});

ipcMain.handle("show-about", () => {
  dialog.showMessageBox(mainWindow, {
    type: "info",
    title: "About Myanmar Car Finance Tracker",
    message: "Myanmar Car Finance Tracker",
    detail: `Version: ${app.getVersion()}\n\nA professional car rental and transportation business management system designed for Myanmar businesses.\n\nFeatures:\n• Car fleet management\n• Income and expense tracking\n• Advanced analytics and reporting\n• Myanmar language support\n• Offline data storage\n\n© 2024 Myanmar Car Finance Tracker`,
    buttons: ["OK"],
  });
});

ipcMain.handle("close-splash", () => {
  if (splashWindow) {
    splashWindow.close();
  }
});

ipcMain.handle("show-notification", (event, title, body) => {
  // This would integrate with the system notification system
  console.log("Notification:", title, body);
});

app.whenReady().then(createSplashWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createSplashWindow();
  }
});

// Security: Prevent navigation to external URLs
app.on("web-contents-created", (event, contents) => {
  contents.on("new-window", (navigationEvent, navigationUrl) => {
    navigationEvent.preventDefault();
  });

  contents.on("will-navigate", (navigationEvent, navigationUrl) => {
    if (navigationUrl !== contents.getURL()) {
      navigationEvent.preventDefault();
    }
  });
});
