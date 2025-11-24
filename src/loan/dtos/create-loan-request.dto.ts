import { IsString, IsEmail, IsNotEmpty, IsNumber, IsPositive, Min, Max } from 'class-validator';

export class CreateLoanRequestDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  documentNumber: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsNumber()
  @IsPositive()
  @Min(1000)
  requestedAmount: number;

  @IsNumber()
  @IsPositive()
  @Min(1)
  @Max(60)
  requestedMonths: number;
}
