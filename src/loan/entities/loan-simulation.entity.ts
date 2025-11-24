import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { PaymentSchedule } from './payment-schedule.entity';

/**
 * Entidad que representa una simulación de préstamo
 * Corresponde a la pantalla "Resultado de la simulación"
 */
@Entity('loan_simulations')
export class LoanSimulation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('decimal', { precision: 10, scale: 2 })
  loanAmount: number;

  @Column('decimal', { precision: 5, scale: 2 })
  interestRate: number;

  @Column('int')
  months: number;

  @Column('decimal', { precision: 10, scale: 2 })
  monthlyPayment: number;

  @Column('decimal', { precision: 10, scale: 2 })
  totalInterest: number;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @CreateDateColumn()
  createdAt: Date;

  // Relación 1:N - Una simulación tiene muchos pagos programados
  @OneToMany(() => PaymentSchedule, (payment) => payment.loanSimulation, {
    cascade: true,
  })
  paymentSchedule: PaymentSchedule[];
}
