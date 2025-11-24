import { IsNumber, IsPositive, Min, Max } from 'class-validator';

export class CreateLoanSimulationDto {
  @IsNumber()
  @IsPositive()
  @Min(1000)
  loanAmount: number;

  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(60)
  months: number;
}
