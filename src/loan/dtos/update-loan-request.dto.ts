import { IsString, IsIn, IsOptional, IsNumber, IsPositive } from 'class-validator';

export class UpdateLoanRequestDto {
  @IsOptional()
  @IsString()
  @IsIn(['pending', 'approved', 'rejected', 'in_review'])
  status?: 'pending' | 'approved' | 'rejected' | 'in_review';

  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  approvedAmount?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  approvedMonths?: number;
}
