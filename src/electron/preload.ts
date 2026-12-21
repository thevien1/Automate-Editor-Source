import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  authorizeRuntime: (data: {packagePath: string; password?: string; activate?: boolean}) => ipcRenderer.invoke('runtime:authorize', data),
  getLicenseStatus: () => ipcRenderer.invoke('license:status'),
  startRecorder: (options: { port: number }) => ipcRenderer.invoke('recorder:start', options),
  stopRecorder: () => ipcRenderer.invoke('recorder:stop'),
  onRecorderStatus: (callback: (status: any) => void) => {
    const handler = (_event: any, status: any) => callback(status);
    ipcRenderer.on('recorder:status', handler);
    return () => ipcRenderer.removeListener('recorder:status', handler);
  },
  platform: process.platform,
  readMailCode: (data:any) => ipcRenderer.invoke('mail:readCode',data),
  cancelMailCode: (requestId:string) => ipcRenderer.invoke('mail:cancel',requestId),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  getUpdateState: () => ipcRenderer.invoke('updater:state'),
  installUpdate: () => ipcRenderer.invoke('updater:install'),
  onUpdateState: (callback: (state: any) => void) => {
    const handler = (_event: any, state: any) => callback(state);
    ipcRenderer.on('updater:state', handler);
    return () => ipcRenderer.removeListener('updater:state', handler);
  },
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  openFolderDialog: () => ipcRenderer.invoke('dialog:openFolder'),
  openFileDialog: (options?: any) => ipcRenderer.invoke('dialog:openFile', options),
  saveFileDialog: (options?: any) => ipcRenderer.invoke('dialog:saveFile', options),
  saveProjectToDisk: (projectData: any) => ipcRenderer.invoke('fs:saveProject', projectData),
  saveRuntimeConfig: (data: { folderPath: string; runtimeConfig: any }) => ipcRenderer.invoke('fs:saveRuntimeConfig', data),
  readProjectFromDisk: (folderPath: string) => ipcRenderer.invoke('fs:readProject', folderPath),
  runWorkflow: (projectData: any) => ipcRenderer.invoke('automation:run', projectData),
  launchBrowser: (options?: { port?: string | number; url?: string; profileName?: string; windowSize?: any; windowPosition?: any; scale?: number; proxy?: string }) => ipcRenderer.invoke('automation:launchBrowser', options),
  launchMultiThreads: (data: any) => ipcRenderer.invoke('automation:launchMultiThreads', data),
  testPort: (port: string | number) => ipcRenderer.invoke('automation:testPort', port),
  checkIp: (options?: { proxy?: string; timeoutMs?: number }) => ipcRenderer.invoke('automation:checkIp', options),
  cdpAction: (data: { port: string | number; action: string; payload?: any }) => ipcRenderer.invoke('automation:cdpAction', data),
  fileAction: (data: { action: string; payload?: any }) => ipcRenderer.invoke('fs:fileAction', data),
  getDisplays: () => ipcRenderer.invoke('system:getDisplays'),
  newWindow: () => ipcRenderer.invoke('app:newWindow'),
  getDefaultSavePath: () => ipcRenderer.invoke('app:getDefaultSavePath'),
  checkPathExists: (targetPath: string) => ipcRenderer.invoke('app:checkPathExists', targetPath),
  openExternal: (url: string) => ipcRenderer.invoke('app:openExternal', url),
  buildPackage: (data: any) => ipcRenderer.invoke('fs:buildPackage', data),
  readPackage: (packagePath: string) => ipcRenderer.invoke('fs:readPackage', packagePath),
  showInFolder: (targetPath: string) => ipcRenderer.invoke('fs:showInFolder', targetPath),
  getLaunchArgs: () => ipcRenderer.invoke('app:getLaunchArgs'),
  onWorkflowAutoApply: (callback: (data: { nodes: any[]; target?: string; includeExisting?: boolean }) => void) => {
    const handler = (_event: any, data: any) => callback(data);
    ipcRenderer.on('workflow:auto-apply-nodes', handler);
    return () => ipcRenderer.removeListener('workflow:auto-apply-nodes', handler);
  },
});

