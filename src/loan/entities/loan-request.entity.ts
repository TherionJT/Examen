import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { LoanDocument } from './loan-document.entity';

/**
 * Entidad que representa una solicitud de préstamo
 * Corresponde a la pantalla de "Datos personales" con información del solicitante
 */
@Entity('loan_requests')
export class LoanRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 255 })
  fullName: string;

  @Column('varchar', { length: 50 })
  documentNumber: string;

  @Column('varchar', { length: 255 })
  email: string;

  @Column('varchar', { length: 50 })
  phone: string;

  @Column('decimal', { precision: 10, scale: 2 })
  requestedAmount: number;

  @Column('int')
  requestedMonths: number;

  @Column('varchar', { length: 20, default: 'pending' })
  status: 'pending' | 'approved' | 'rejected' | 'in_review';

  @Column('text', { nullable: true })
  rejectionReason: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  approvedAmount: number;

  @Column('int', { nullable: true })
  approvedMonths: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relación 1:N - Una solicitud puede tener múltiples documentos
  @OneToMany(() => LoanDocument, (document) => document.loanRequest, {
    cascade: true,
  })
  documents: LoanDocument[];
}
