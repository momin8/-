export enum RemovalMode {
  AUTO = 'AUTO',
  CUSTOM = 'CUSTOM'
}

export interface ImageState {
  original: string | null;
  processed: string | null;
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
}