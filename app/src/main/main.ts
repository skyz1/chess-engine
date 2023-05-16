/* eslint global-require: off, no-console: off, promise/always-return: off */

/**
 * This module executes inside of electron's main process. You can start
 * electron renderer process from here and communicate with the other processes
 * through IPC.
 *
 * When running `npm run build` or `npm run build:main`, this file is compiled to
 * `./src/main.js` using webpack. This gives us some performance wins.
 */
import { ChildProcessWithoutNullStreams, spawn } from 'child_process';
import { BrowserWindow, app, dialog, ipcMain, shell } from 'electron';
import log from 'electron-log';
import { autoUpdater } from 'electron-updater';
import path from 'path';
import MenuBuilder from './menu';
import { resolveHtmlPath } from './util';

class AppUpdater {
  constructor() {
    log.transports.file.level = 'info';
    autoUpdater.logger = log;
    autoUpdater.checkForUpdatesAndNotify();
  }
}

let mainWindow: BrowserWindow | null = null;

ipcMain.on('ipc-example', async (event, arg) => {
  const msgTemplate = (pingPong: string) => `IPC test: ${pingPong}`;
  console.log(msgTemplate(arg));
  event.reply('ipc-example', msgTemplate('pong'));
});

if (process.env.NODE_ENV === 'production') {
  const sourceMapSupport = require('source-map-support');
  sourceMapSupport.install();
}

const isDebug =
  process.env.NODE_ENV === 'development' || process.env.DEBUG_PROD === 'true';

if (isDebug) {
  require('electron-debug')();
}

const installExtensions = async () => {
  const installer = require('electron-devtools-installer');
  const forceDownload = !!process.env.UPGRADE_EXTENSIONS;
  const extensions = ['REACT_DEVELOPER_TOOLS'];

  return installer
    .default(
      extensions.map((name) => installer[name]),
      forceDownload
    )
    .catch(console.log);
};

const createWindow = async () => {
  if (isDebug) {
    await installExtensions();
  }

  const RESOURCES_PATH = app.isPackaged
    ? path.join(process.resourcesPath, 'assets')
    : path.join(__dirname, '../../assets');

  const getAssetPath = (...paths: string[]): string => {
    return path.join(RESOURCES_PATH, ...paths);
  };

  mainWindow = new BrowserWindow({
    show: false,
    width: 1024,
    height: 728,
    icon: getAssetPath('icon.png'),
    webPreferences: {
      preload: app.isPackaged
        ? path.join(__dirname, 'preload.js')
        : path.join(__dirname, '../../.erb/dll/preload.js'),
    },
  });

  mainWindow.loadURL(resolveHtmlPath('index.html'));

  let engineProcess: ChildProcessWithoutNullStreams | null;

  ipcMain.handle('engine-start', (event, enginePath) => {
    if (engineProcess) {
      engineProcess.kill();
      engineProcess = null;
    }
    engineProcess = spawn(enginePath);
    // handle engine process output
    engineProcess.stdout.on('data', (data: any) => {
      console.log(`stdout: ${data}`);
    });
    engineProcess.stderr.on('data', (data: any) => {
      console.error(`stderr: ${data}`);
    });
    engineProcess.on('close', (code: any) => {
      console.log(`engine process exited with code ${code}`);
    });
    engineProcess.stdin.write('uci\nisready\nucinewgame\nposition startpos\n');
  });

  const readBufferUntil = async (command: string): Promise<string> => {
    let listener = (data: any) => {};
    let rejectRef = () => {};

    if (!engineProcess) {
      throw Error('Engine not started');
    }

    const response = await new Promise<string>((resolve, reject) => {
      let backlog = '';
      listener = (data: any) => {
        const str = data.toString() as string;

        if (str.indexOf('\n') >= 0) {
          const lines = str.split('\n');
          backlog += lines[0];

          [backlog, ...lines.slice(1, lines.length - 1)].forEach((line) => {
            if (line.startsWith(command)) {
              resolve(line);
            }
          });

          backlog = lines[lines.length - 1];
        } else {
          backlog += str;
        }
      };
      rejectRef = reject;
      engineProcess?.stdout.on('data', listener);
      engineProcess?.once('error', reject);
      engineProcess?.once('close', reject);
    });

    engineProcess?.stdout.removeListener('data', listener);
    engineProcess?.removeListener('error', rejectRef);
    engineProcess?.removeListener('close', rejectRef);

    return response;
  };

  ipcMain.handle('engine-get-best-move', (event, fen) => {
    engineProcess?.stdin.write(`position fen ${fen}\ngo movetime 1000\n`);
    return readBufferUntil('bestmove');
  });

  ipcMain.handle('engine-quit', () => {
    engineProcess?.stdin.write(`quit\n`);
  });

  mainWindow.on('ready-to-show', () => {
    if (!mainWindow) {
      throw new Error('"mainWindow" is not defined');
    }
    if (process.env.START_MINIMIZED) {
      mainWindow.minimize();
    } else {
      mainWindow.show();
    }
  });

  ipcMain.handle('engine-open', async (): Promise<string | undefined> => {
    if (!mainWindow) {
      throw new Error('"mainWindow" is not defined');
    }

    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
    });

    if (!result.canceled) {
      return result.filePaths[0];
    }
    return undefined;
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const menuBuilder = new MenuBuilder(mainWindow);
  menuBuilder.buildMenu();

  // Open urls in the user's browser
  mainWindow.webContents.setWindowOpenHandler((edata) => {
    shell.openExternal(edata.url);
    return { action: 'deny' };
  });

  // Remove this if your app does not use auto updates
  // eslint-disable-next-line
  new AppUpdater();
};

/**
 * Add event listeners...
 */

app.on('window-all-closed', () => {
  // Respect the OSX convention of having the application in memory even
  // after all windows have been closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app
  .whenReady()
  .then(() => {
    createWindow();
    app.on('activate', () => {
      // On macOS it's common to re-create a window in the app when the
      // dock icon is clicked and there are no other windows open.
      if (mainWindow === null) createWindow();
    });
  })
  .catch(console.log);
