import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type {
  IFileStorage,
  StoreFileData,
} from '../interfaces/file-storage.interface.js';

// Physical upload is out of scope: only keys are generated, nothing is stored.
@Injectable()
export class MockFileStorage implements IFileStorage {
  store({ taskId, fileName }: StoreFileData): Promise<string> {
    return Promise.resolve(`tasks/${taskId}/${randomUUID()}/${fileName}`);
  }

  getDownloadUrl(storageKey: string): Promise<string> {
    return Promise.resolve(
      `https://files.example.com/${encodeURI(storageKey)}`,
    );
  }

  delete(): Promise<void> {
    return Promise.resolve();
  }
}
