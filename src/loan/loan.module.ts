import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoanController } from './loan.controller';
import { LoanCalculatorService } from './services/loan-calculator.service';
import { LoanApprovalService } from './services/loan-approval.service';
import { LoanSimulation } from './entities/loan-simulation.entity';
import { PaymentSchedule } from './entities/payment-schedule.entity';
import { LoanRequest } from './entities/loan-request.entity';
import { LoanDocument } from './entities/loan-document.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LoanSimulation,
      PaymentSchedule,
      LoanRequest,
      LoanDocument,
    ]),
    NotificationsModule, // Importar para acceder al WebhookService
  ],
  controllers: [LoanController],
  providers: [
    LoanCalculatorService, // SOLO lógica de negocio: cálculos financieros
    LoanApprovalService,   // SOLO lógica de negocio: validaciones y aprobaciones
  ],
  exports: [
    LoanCalculatorService,
    LoanApprovalService,
  ],
})
export class LoanModule {}
