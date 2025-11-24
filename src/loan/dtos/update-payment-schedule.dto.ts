import { IsNumber, IsPositive, IsOptional, Min } from 'class-validator';

export class UpdatePaymentScheduleDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1)
  month?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  payment?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  principal?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  interest?: number;

  @IsOptional()
  @IsNumber()
  balance?: number;
}
