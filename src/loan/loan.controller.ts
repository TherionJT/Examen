import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  Put,
  UseInterceptors,
  UploadedFile,
  ValidationPipe,
  UsePipes,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { LoanCalculatorService } from './services/loan-calculator.service';
import { LoanApprovalService } from './services/loan-approval.service';
import { WebhookService } from '../notifications/webhook.service';
import { LoanSimulation } from './entities/loan-simulation.entity';
import { PaymentSchedule } from './entities/payment-schedule.entity';
import { LoanRequest } from './entities/loan-request.entity';
import { LoanDocument } from './entities/loan-document.entity';
import { CreateLoanSimulationDto } from './dtos/create-loan-simulation.dto';
import { UpdateLoanSimulationDto } from './dtos/update-loan-simulation.dto';
import { CreateLoanRequestDto } from './dtos/create-loan-request.dto';
import { UpdateLoanRequestDto } from './dtos/update-loan-request.dto';
import { CreateLoanDocumentDto } from './dtos/create-loan-document.dto';
import { UpdatePaymentScheduleDto } from './dtos/update-payment-schedule.dto';
import { UpdateLoanDocumentDto } from './dtos/update-loan-document.dto';

@Controller('loan')
export class LoanController {
  constructor(
    // Repositorios para CRUD
    @InjectRepository(LoanSimulation)
    private readonly simulationRepo: Repository<LoanSimulation>,
    @InjectRepository(PaymentSchedule)
    private readonly paymentScheduleRepo: Repository<PaymentSchedule>,
    @InjectRepository(LoanRequest)
    private readonly requestRepo: Repository<LoanRequest>,
    @InjectRepository(LoanDocument)
    private readonly documentRepo: Repository<LoanDocument>,
    // Servicios SOLO para lógica de negocio
    private readonly calculator: LoanCalculatorService,
    private readonly approvalService: LoanApprovalService,
    private readonly webhookService: WebhookService,
  ) {}

  // ========== ENDPOINTS DE SIMULACIÓN ==========

  /**
   * POST /loan/simulations
   * Crea una nueva simulación de préstamo
   */
  @Post('simulations')
  @UsePipes(new ValidationPipe({ transform: true }))
  async createSimulation(@Body() createDto: CreateLoanSimulationDto) {
    const { loanAmount, months } = createDto;

    // LÓGICA DE NEGOCIO: Calcular usando el servicio
    const monthlyPayment = this.calculator.calculateMonthlyPayment(
      loanAmount,
      months,
    );
    const totalInterest = this.calculator.calculateTotalInterest(
      monthlyPayment,
      months,
      loanAmount,
    );
    const totalAmount = this.calculator.calculateTotalAmount(
      monthlyPayment,
      months,
    );
    const scheduleData = this.calculator.generatePaymentSchedule(
      loanAmount,
      monthlyPayment,
      months,
    );

    // CRUD: Guardar en base de datos
    const simulation = this.simulationRepo.create({
      loanAmount,
      interestRate: this.calculator.getAnnualInterestRate(),
      months,
      monthlyPayment,
      totalInterest,
      totalAmount,
      paymentSchedule: [],
    });

    await this.simulationRepo.save(simulation);

    // Crear cronograma de pagos
    const paymentSchedules = scheduleData.map((item) =>
      this.paymentScheduleRepo.create({
        ...item,
        loanSimulation: simulation,
      }),
    );

    await this.paymentScheduleRepo.save(paymentSchedules);

    // Cargar cronograma completo
    simulation.paymentSchedule = paymentSchedules;

    // Invocar webhook interno para notificación WebSocket
    await this.webhookService.processNotification({
      entity: 'simulation',
      operation: 'created',
      resourceId: simulation.id,
      data: {
        loanAmount: simulation.loanAmount,
        months: simulation.months,
        monthlyPayment: simulation.monthlyPayment,
        totalAmount: simulation.totalAmount,
      },
    });

    return simulation;
  }

  /**
   * GET /loan/simulations
   * Obtiene todas las simulaciones
   */
  @Get('simulations')
  async getAllSimulations() {
    return await this.simulationRepo.find({
      relations: ['paymentSchedule'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * GET /loan/simulations/:id
   * Obtiene una simulación específica
   */
  @Get('simulations/:id')
  async getSimulation(@Param('id') id: string) {
    const simulation = await this.simulationRepo.findOne({
      where: { id },
      relations: ['paymentSchedule'],
    });

    if (!simulation) {
      throw new NotFoundException(`Simulación con ID ${id} no encontrada`);
    }

    return simulation;
  }

  /**
   * DELETE /loan/simulations/:id
   * Elimina una simulación
   */
  @Delete('simulations/:id')
  async deleteSimulation(@Param('id') id: string) {
    const simulation = await this.simulationRepo.findOne({ where: { id } });

    if (!simulation) {
      throw new NotFoundException(`Simulación con ID ${id} no encontrada`);
    }

    await this.simulationRepo.remove(simulation);
    return { message: 'Simulación eliminada correctamente' };
  }

  /**
   * PUT /loan/simulations/:id
   * Actualiza una simulación existente
   */
  @Put('simulations/:id')
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateSimulation(
    @Param('id') id: string,
    @Body() updateDto: UpdateLoanSimulationDto,
  ) {
    const simulation = await this.simulationRepo.findOne({
      where: { id },
      relations: ['paymentSchedule'],
    });

    if (!simulation) {
      throw new NotFoundException(`Simulación con ID ${id} no encontrada`);
    }

    // Si cambian monto o meses, recalcular
    if (updateDto.loanAmount || updateDto.months) {
      const loanAmount = updateDto.loanAmount || simulation.loanAmount;
      const months = updateDto.months || simulation.months;

      // LÓGICA DE NEGOCIO: Recalcular
      const monthlyPayment = this.calculator.calculateMonthlyPayment(
        loanAmount,
        months,
      );
      const totalInterest = this.calculator.calculateTotalInterest(
        monthlyPayment,
        months,
        loanAmount,
      );
      const totalAmount = this.calculator.calculateTotalAmount(
        monthlyPayment,
        months,
      );
      const scheduleData = this.calculator.generatePaymentSchedule(
        loanAmount,
        monthlyPayment,
        months,
      );

      // Actualizar simulación
      simulation.loanAmount = loanAmount;
      simulation.months = months;
      simulation.monthlyPayment = monthlyPayment;
      simulation.totalInterest = totalInterest;
      simulation.totalAmount = totalAmount;

      // Eliminar cronograma anterior
      await this.paymentScheduleRepo.remove(simulation.paymentSchedule);

      // Crear nuevo cronograma
      const newSchedule = scheduleData.map((item) =>
        this.paymentScheduleRepo.create({
          ...item,
          loanSimulation: simulation,
        }),
      );

      await this.paymentScheduleRepo.save(newSchedule);
      simulation.paymentSchedule = newSchedule;
    }

    await this.simulationRepo.save(simulation);

    // Notificar actualización vía webhook
    await this.webhookService.processNotification({
      entity: 'simulation',
      operation: 'updated',
      resourceId: simulation.id,
      data: {
        loanAmount: simulation.loanAmount,
        months: simulation.months,
        monthlyPayment: simulation.monthlyPayment,
      },
    });

    return simulation;
  }

  // ========== ENDPOINTS DE SOLICITUDES ==========

  /**
   * POST /loan/requests
   * Crea una nueva solicitud de préstamo
   */
  @Post('requests')
  @UsePipes(new ValidationPipe({ transform: true }))
  async createRequest(@Body() createDto: CreateLoanRequestDto) {
    const request = this.requestRepo.create(createDto);
    await this.requestRepo.save(request);

    // Notificar creación vía webhook
    await this.webhookService.processNotification({
      entity: 'request',
      operation: 'created',
      resourceId: request.id,
      data: {
        fullName: request.fullName,
        requestedAmount: request.requestedAmount,
        status: request.status,
      },
    });

    return request;
  }

  /**
   * GET /loan/requests
   * Obtiene todas las solicitudes (opcionalmente filtradas por estado)
   */
  @Get('requests')
  async getAllRequests(@Query('status') status?: string) {
    if (status) {
      return await this.requestRepo.find({ where: { status: status as any } });
    }
    return await this.requestRepo.find();
  }

  /**
   * GET /loan/requests/:id
   * Obtiene una solicitud específica
   */
  @Get('requests/:id')
  async getRequest(@Param('id') id: string) {
    const request = await this.requestRepo.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }
    return request;
  }

  /**
   * PATCH /loan/requests/:id
   * Actualiza el estado de una solicitud
   */
  @Patch('requests/:id')
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateRequest(
    @Param('id') id: string,
    @Body() updateDto: UpdateLoanRequestDto,
  ) {
    const request = await this.requestRepo.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }
    
    Object.assign(request, updateDto);
    await this.requestRepo.save(request);

    // Notificar actualización vía webhook
    await this.webhookService.processNotification({
      entity: 'request',
      operation: 'updated',
      resourceId: request.id,
      data: {
        fullName: request.fullName,
        status: request.status,
        approvedAmount: request.approvedAmount,
      },
    });

    return request;
  }

  /**
   * DELETE /loan/requests/:id
   * Elimina una solicitud (solo si está pendiente)
   */
  @Delete('requests/:id')
  async deleteRequest(@Param('id') id: string) {
    const request = await this.requestRepo.findOne({ where: { id } });
    if (!request) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }
    await this.requestRepo.remove(request);
    return { message: 'Solicitud eliminada correctamente' };
  }

  // ========== ENDPOINTS DE DOCUMENTOS ==========

  /**
   * POST /loan/requests/:id/documents
   * Agrega un documento a una solicitud
   */
  @Post('requests/:id/documents')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedMimes = [
          'application/pdf',
          'image/jpeg',
          'image/jpg',
          'image/png',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error('Tipo de archivo no permitido'), false);
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  )
  async uploadDocument(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType: string,
  ) {
    const documentDto: CreateLoanDocumentDto = {
      originalName: file.originalname,
      filePath: file.path,
      mimeType: file.mimetype,
      fileSize: file.size,
      documentType: (documentType as any) || 'other',
    };

    const loanRequest = await this.requestRepo.findOne({ where: { id } });
    if (!loanRequest) {
      throw new NotFoundException(`Solicitud con ID ${id} no encontrada`);
    }

    const document = this.documentRepo.create({
      ...documentDto,
      loanRequest,
    });
    await this.documentRepo.save(document);

    // Notificar creación de documento vía webhook
    await this.webhookService.processNotification({
      entity: 'document',
      operation: 'created',
      resourceId: id,
      data: {
        originalName: file.originalname,
        documentType: documentDto.documentType,
        fileSize: file.size,
      },
    });

    return document;
  }

  /**
   * GET /loan/requests/:id/documents
   * Obtiene todos los documentos de una solicitud
   */
  @Get('requests/:id/documents')
  async getDocuments(@Param('id') id: string) {
    return await this.documentRepo.find({
      where: { loanRequest: { id } },
      relations: ['loanRequest'],
    });
  }

  /**
   * DELETE /loan/documents/:id
   * Elimina un documento específico
   */
  @Delete('documents/:id')
  async deleteDocument(@Param('id') id: string) {
    const document = await this.documentRepo.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException(`Documento con ID ${id} no encontrado`);
    }
    await this.documentRepo.remove(document);
    return { message: 'Documento eliminado correctamente' };
  }

  // ========== ENDPOINTS DE CRONOGRAMA DE PAGOS ==========

  /**
   * GET /loan/payment-schedules
   * Obtiene todos los cronogramas de pago
   */
  @Get('payment-schedules')
  async getAllPaymentSchedules() {
    return await this.paymentScheduleRepo.find({
      relations: ['loanSimulation'],
    });
  }

  /**
   * GET /loan/payment-schedules/:id
   * Obtiene un cronograma específico
   */
  @Get('payment-schedules/:id')
  async getPaymentSchedule(@Param('id') id: string) {
    const schedule = await this.paymentScheduleRepo.findOne({
      where: { id },
      relations: ['loanSimulation'],
    });
    if (!schedule) {
      throw new NotFoundException(`Cronograma con ID ${id} no encontrado`);
    }
    return schedule;
  }

  /**
   * PUT /loan/payment-schedules/:id
   * Actualiza un cronograma de pago
   */
  @Put('payment-schedules/:id')
  @UsePipes(new ValidationPipe({ transform: true }))
  async updatePaymentSchedule(
    @Param('id') id: string,
    @Body() updateDto: UpdatePaymentScheduleDto,
  ) {
    const payment = await this.paymentScheduleRepo.findOne({ where: { id } });
    if (!payment) {
      throw new NotFoundException(`Cronograma con ID ${id} no encontrado`);
    }
    
    Object.assign(payment, updateDto);
    await this.paymentScheduleRepo.save(payment);

    // Notificar actualización vía webhook
    await this.webhookService.processNotification({
      entity: 'payment',
      operation: 'updated',
      resourceId: payment.id,
      data: {
        month: payment.month,
        payment: payment.payment,
        balance: payment.balance,
      },
    });

    return payment;
  }

  /**
   * DELETE /loan/payment-schedules/:id
   * Elimina un cronograma de pago
   */
  @Delete('payment-schedules/:id')
  async deletePaymentSchedule(@Param('id') id: string) {
    const schedule = await this.paymentScheduleRepo.findOne({ where: { id } });
    if (!schedule) {
      throw new NotFoundException(`Cronograma con ID ${id} no encontrado`);
    }
    await this.paymentScheduleRepo.remove(schedule);
    return { message: 'Cronograma eliminado correctamente' };
  }

  /**
   * GET /loan/simulations/:id/payment-schedules
   * Obtiene todos los cronogramas de una simulación específica
   */
  @Get('simulations/:id/payment-schedules')
  async getPaymentSchedulesBySimulation(@Param('id') id: string) {
    return await this.paymentScheduleRepo.find({
      where: { loanSimulation: { id } },
      relations: ['loanSimulation'],
    });
  }

  /**
   * GET /loan/simulations/:id/payment-schedules/pending
   * Obtiene los pagos pendientes de una simulación (con saldo > 0)
   */
  @Get('simulations/:id/payment-schedules/pending')
  async getPendingPaymentsBySimulation(@Param('id') id: string) {
    return await this.paymentScheduleRepo.find({
      where: { loanSimulation: { id }, balance: MoreThan(0) },
      relations: ['loanSimulation'],
    });
  }

  // ========== ENDPOINTS DE DOCUMENTOS AVANZADOS ==========

  /**
   * GET /loan/documents
   * Obtiene todos los documentos
   */
  @Get('documents')
  async getAllDocuments() {
    return await this.documentRepo.find({
      relations: ['loanRequest'],
    });
  }

  /**
   * GET /loan/documents/:id/detail
   * Obtiene un documento específico con detalles completos
   */
  @Get('documents/:id/detail')
  async getDocumentDetail(@Param('id') id: string) {
    const document = await this.documentRepo.findOne({
      where: { id },
      relations: ['loanRequest'],
    });
    if (!document) {
      throw new NotFoundException(`Documento con ID ${id} no encontrado`);
    }
    return document;
  }

  /**
   * PUT /loan/documents/:id
   * Actualiza un documento
   */
  @Put('documents/:id')
  @UsePipes(new ValidationPipe({ transform: true }))
  async updateDocument(
    @Param('id') id: string,
    @Body() updateDto: UpdateLoanDocumentDto,
  ) {
    const document = await this.documentRepo.findOne({ where: { id } });
    if (!document) {
      throw new NotFoundException(`Documento con ID ${id} no encontrado`);
    }
    
    Object.assign(document, updateDto);
    await this.documentRepo.save(document);

    // Notificar actualización vía webhook
    await this.webhookService.processNotification({
      entity: 'document',
      operation: 'updated',
      resourceId: document.id,
      data: {
        originalName: document.originalName,
        documentType: document.documentType,
        fileSize: document.fileSize,
      },
    });

    return document;
  }

  /**
   * GET /loan/documents/type/:type
   * Obtiene documentos por tipo (identity/income_proof/bank_statement)
   */
  @Get('documents/type/:type')
  async getDocumentsByType(@Param('type') type: string) {
    return await this.documentRepo.find({
      where: { documentType: type as any },
      relations: ['loanRequest'],
    });
  }

  /**
   * GET /loan/requests/:id/documents/full
   * Obtiene documentos de una solicitud con datos completos (alias)
   */
  @Get('requests/:id/documents/full')
  async getDocumentsByRequestFull(@Param('id') id: string) {
    return await this.documentRepo.find({
      where: { loanRequest: { id } },
      relations: ['loanRequest'],
      order: { uploadedAt: 'DESC' },
    });
  }

  /**
   * GET /loan/documents/statistics
   * Obtiene estadísticas de documentos (cantidad por tipo y tamaño total)
   */
  @Get('documents/statistics/all')
  async getDocumentStatistics() {
    const totalDocuments = await this.documentRepo.count();
    const totalSize = await this.documentRepo
      .createQueryBuilder('doc')
      .select('SUM(doc.fileSize)', 'total')
      .getRawOne<{ total: number }>();
    
    const byType = await this.documentRepo
      .createQueryBuilder('doc')
      .select('doc.documentType', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('doc.documentType')
      .getRawMany<{ type: string; count: string }>();

    return {
      totalDocuments,
      totalSize: totalSize?.total || 0,
      byType: byType.map((item) => ({
        type: item.type,
        count: Number.parseInt(item.count, 10),
      })),
    };
  }
}
