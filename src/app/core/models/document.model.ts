export interface RequestDocument {
  id: number;
  requestId: number;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'jpg' | 'png';
  uploadedBy: number;
  createdAt: string;
}
