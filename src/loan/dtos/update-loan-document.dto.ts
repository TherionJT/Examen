import { IsString, IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDocumentDto {
  @IsOptional()
  @IsString()
  originalName?: string;

  @IsOptional()
  @IsString()
  @IsIn(['identity', 'income_proof', 'other'])
  documentType?: 'identity' | 'income_proof' | 'other';
}
