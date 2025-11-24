import { Injectable } from '@nestjs/common';
import { PaymentSchedule } from '../entities/payment-schedule.entity';

/**
 * Servicio de lógica de negocio para simulaciones de préstamos

 * RESPONSABILIDAD: Solo cálculos financieros y validaciones
 */
@Injectable()
export class LoanCalculatorService {
  // Tasa de interés anual fija
  private readonly ANNUAL_INTEREST_RATE = 15;

  /**
   * Calcula la cuota mensual usando el sistema de amortización francés
   */
  calculateMonthlyPayment(loanAmount: number, months: number): number {
    const monthlyRate = this.ANNUAL_INTEREST_RATE / 100 / 12;
    const monthlyPayment =
      (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
      (Math.pow(1 + monthlyRate, months) - 1);

    return Math.round(monthlyPayment * 100) / 100;
  }

  /**
   * Calcula los intereses totales del préstamo
   */
  calculateTotalInterest(
    monthlyPayment: number,
    months: number,
    loanAmount: number,
  ): number {
    const totalAmount = monthlyPayment * months;
    const totalInterest = totalAmount - loanAmount;
    return Math.round(totalInterest * 100) / 100;
  }

  /**
   * Calcula el monto total a pagar
   */
  calculateTotalAmount(monthlyPayment: number, months: number): number {
    return Math.round(monthlyPayment * months * 100) / 100;
  }

  /**
   * Genera el cronograma de pagos completo (tabla de amortización)
   * @returns Array de objetos con el desglose mensual
   */
  generatePaymentSchedule(
    loanAmount: number,
    monthlyPayment: number,
    months: number,
  ): Partial<PaymentSchedule>[] {
    const monthlyRate = this.ANNUAL_INTEREST_RATE / 100 / 12;
    const schedule: Partial<PaymentSchedule>[] = [];
    let balance = loanAmount;

    for (let month = 1; month <= months; month++) {
      // Calcular interés del mes
      const interest = balance * monthlyRate;
      
      // Calcular amortización de capital
      const principal = monthlyPayment - interest;
      
      // Actualizar saldo
      balance = balance - principal;

      // Ajustar último mes para evitar decimales residuales
      if (month === months) {
        balance = 0;
      }

      schedule.push({
        month,
        payment: Math.round(monthlyPayment * 100) / 100,
        principal: Math.round(principal * 100) / 100,
        interest: Math.round(interest * 100) / 100,
        balance: Math.round(Math.max(0, balance) * 100) / 100,
      });
    }

    return schedule;
  }

  /**
   * Valida que el monto del préstamo esté en el rango permitido
   */
  validateLoanAmount(amount: number): boolean {
    return amount >= 1000 && amount <= 100000;
  }

  /**
   * Valida que el plazo esté en el rango permitido
   */
  validateMonths(months: number): boolean {
    return months >= 1 && months <= 60;
  }

  /**
   * Obtiene la tasa de interés anual configurada
   */
  getAnnualInterestRate(): number {
    return this.ANNUAL_INTEREST_RATE;
  }

  /**
   * Calcula la relación deuda-ingreso (DTI)
   * Usado para evaluar capacidad de pago
   */
  calculateDebtToIncomeRatio(
    monthlyPayment: number,
    monthlyIncome: number,
  ): number {
    if (monthlyIncome <= 0) return 0;
    return Math.round((monthlyPayment / monthlyIncome) * 100 * 100) / 100;
  }

  /**
   * Determina si el préstamo es viable según DTI
   * Regla: DTI no debe exceder 40%
   */
  isLoanAffordable(monthlyPayment: number, monthlyIncome: number): boolean {
    const dti = this.calculateDebtToIncomeRatio(monthlyPayment, monthlyIncome);
    return dti <= 40;
  }
}
