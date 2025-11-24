import { IsString, IsIn, IsNotEmpty } from 'class-validator';

export class CreateLoanDocumentDto {
  @IsString()
  @IsNotEmpty()
  originalName: string;

  @IsString()
  @IsNotEmpty()
  filePath: string;

  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @IsNotEmpty()
  fileSize: number;

  @IsString()
  @IsIn(['identity', 'income_proof', 'other'])
  documentType: 'identity' | 'income_proof' | 'other';
}
