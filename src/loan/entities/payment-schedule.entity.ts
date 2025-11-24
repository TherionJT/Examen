import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { LoanSimulation } from './loan-simulation.entity';

/**
 * Entidad que representa cada cuota del plan de pagos
 * Parte de la tabla de amortización mostrada en "Resultado de la simulación"
 */
@Entity('payment_schedules')
export class PaymentSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('int')
  month: number;

  @Column('decimal', { precision: 10, scale: 2 })
  payment: number;

  @Column('decimal', { precision: 10, scale: 2 })
  principal: number;

  @Column('decimal', { precision: 10, scale: 2 })
  interest: number;

  @Column('decimal', { precision: 10, scale: 2 })
  balance: number;

  // Relación N:1 - Muchos pagos pertenecen a una simulación
  @ManyToOne(() => LoanSimulation, (simulation) => simulation.paymentSchedule, {
    onDelete: 'CASCADE',
  })
  loanSimulation: LoanSimulation;
}
