import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { LoanRequest } from './loan-request.entity';

/**
 * Entidad que representa documentos adjuntos a una solicitud
 * Corresponde al campo de "cargar documento" en la pantalla de datos personales
 */
@Entity('loan_documents')
export class LoanDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 255 })
  originalName: string;

  @Column('varchar', { length: 500 })
  filePath: string;

  @Column('varchar', { length: 100 })
  mimeType: string;

  @Column('int')
  fileSize: number;

  @Column('varchar', { length: 50 })
  documentType: 'identity' | 'income_proof' | 'other';

  @CreateDateColumn()
  uploadedAt: Date;

  // Relación N:1 - Muchos documentos pertenecen a una solicitud
  @ManyToOne(() => LoanRequest, (request) => request.documents, {
    onDelete: 'CASCADE',
  })
  loanRequest: LoanRequest;
}
