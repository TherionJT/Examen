export class LoanSimulationResponseDto {
  id: string;
  loanAmount: number;
  interestRate: number;
  months: number;
  monthlyPayment: number;
  totalInterest: number;
  totalAmount: number;
  createdAt: Date;
  paymentSchedule: PaymentScheduleDto[];
}

export class PaymentScheduleDto {
  id: string;
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}
