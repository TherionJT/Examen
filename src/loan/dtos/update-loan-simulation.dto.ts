import { IsNumber, IsPositive, Min, Max, IsOptional } from 'class-validator';

export class UpdateLoanSimulationDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1000)
  loanAmount?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(60)
  months?: number;
}
