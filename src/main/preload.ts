// Disable no-unused-vars, broken for spread args
/* eslint no-unused-vars: off */
import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

export type Channels = 'ipc-example';

const electronHandler = {
  ipcRenderer: {
    sendMessage(channel: Channels, ...args: unknown[]) {
      ipcRenderer.send(channel, ...args);
    },
    on(channel: Channels, func: (...args: unknown[]) => void) {
      const subscription = (_event: IpcRendererEvent, ...args: unknown[]) =>
        func(...args);
      ipcRenderer.on(channel, subscription);

      return () => {
        ipcRenderer.removeListener(channel, subscription);
      };
    },
    once(channel: Channels, func: (...args: unknown[]) => void) {
      ipcRenderer.once(channel, (_event, ...args) => func(...args));
    },
  },
  
  // Customer API
  customer: {
    getAll: () => ipcRenderer.invoke('customer:getAll'),
    getById: (id: string) => ipcRenderer.invoke('customer:getById', id),
    create: (customer: any) => ipcRenderer.invoke('customer:create', customer),
    update: (id: string, updates: any) => ipcRenderer.invoke('customer:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('customer:delete', id),
  },
  
  // Currency Pair API
  currencyPair: {
    getAll: () => ipcRenderer.invoke('currencyPair:getAll'),
    getById: (id: string) => ipcRenderer.invoke('currencyPair:getById', id),
    getBySymbols: (baseCurrency: string, quoteCurrency: string) => 
      ipcRenderer.invoke('currencyPair:getBySymbols', baseCurrency, quoteCurrency),
    create: (pair: any) => ipcRenderer.invoke('currencyPair:create', pair),
    update: (id: string, updates: any) => ipcRenderer.invoke('currencyPair:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('currencyPair:delete', id),
    refreshRates: () => ipcRenderer.invoke('currencyPair:refreshRates'),
  },
  
  // Margin Range API
  marginRange: {
    getAll: () => ipcRenderer.invoke('marginRange:getAll'),
    getById: (id: string) => ipcRenderer.invoke('marginRange:getById', id),
    getByLevel: (level: string) => ipcRenderer.invoke('marginRange:getByLevel', level),
    create: (range: any) => ipcRenderer.invoke('marginRange:create', range),
    update: (id: string, updates: any) => ipcRenderer.invoke('marginRange:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('marginRange:delete', id),
  },
  
  // Settlement Term API
  settlementTerm: {
    getAll: () => ipcRenderer.invoke('settlementTerm:getAll'),
    getById: (id: string) => ipcRenderer.invoke('settlementTerm:getById', id),
    create: (term: any) => ipcRenderer.invoke('settlementTerm:create', term),
    update: (id: string, updates: any) => ipcRenderer.invoke('settlementTerm:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('settlementTerm:delete', id),
  },
  
  // Exchange API
  exchange: {
    calculate: (params: any) => ipcRenderer.invoke('exchange:calculate', params),
    execute: (params: any) => ipcRenderer.invoke('exchange:execute', params),
    getTransactionsByCustomer: (customerId: string) => 
      ipcRenderer.invoke('exchange:getTransactionsByCustomer', customerId),
  },
};

contextBridge.exposeInMainWorld('electron', electronHandler);

export type ElectronHandler = typeof electronHandler;
