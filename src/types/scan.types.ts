export interface ScanRequest {
  url: string;
}

export interface DetectedFileResponse {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  accessible: boolean;
}

export interface ScanResponse {
  id: number;
  url: string;
  title: string;
  filesFound: number;
  files: DetectedFileResponse[];  
  scannedAt: string;
  status: string;
  totalPages?: number;
  totalElements?: number;
}