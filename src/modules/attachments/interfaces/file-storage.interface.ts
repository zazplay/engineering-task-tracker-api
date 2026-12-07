export const FILE_STORAGE = Symbol('FILE_STORAGE');

export interface StoreFileData {
  taskId: string;
  fileName: string;
  contentType: string;
  content: Buffer;
}

export interface IFileStorage {
  /** Returns the key the file is stored under. */
  store(file: StoreFileData): Promise<string>;
  getDownloadUrl(storageKey: string): Promise<string>;
  delete(storageKey: string): Promise<void>;
}
