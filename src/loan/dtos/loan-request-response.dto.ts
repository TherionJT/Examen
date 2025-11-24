export class LoanRequestResponseDto {
  id: string;
  fullName: string;
  documentNumber: string;
  email: string;
  phone: string;
  requestedAmount: number;
  requestedMonths: number;
  status: string;
  rejectionReason?: string;
  approvedAmount?: number;
  approvedMonths?: number;
  createdAt: Date;
  updatedAt: Date;
  documents: LoanDocumentResponseDto[];
}

export class LoanDocumentResponseDto {
  id: string;
  originalName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  documentType: string;
  uploadedAt: Date;
}
