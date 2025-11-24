import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { RestApiService } from '../services/rest-api.service';
import { LoanSimulationType } from '../types/loan-simulation.type';
import { LoanRequestType } from '../types/loan-request.type';
import { LoanApprovalInsightsType, ApprovalStatistics } from '../types/loan-approval-insights.type';

@Resolver()
export class LoanResolver {
  constructor(private readonly restApiService: RestApiService) {}

  // ==================== QUERY 1: Simulación con Análisis de Capacidad ====================
  @Query(() => LoanSimulationType, { 
    description: 'Obtiene una simulación de préstamo con análisis financiero y transformación de datos' 
  })
  async loanSimulationWithAnalysis(
    @Args('id', { type: () => String }) id: string,
  ): Promise<LoanSimulationType> {
    // Obtener datos de la simulación desde REST API
    const simulation = await this.restApiService.getSimulation(id);
    const schedule = await this.restApiService.getSimulationSchedule(id);

    // Transformación de datos: Cálculos adicionales
    const costoFinancieroTotal = simulation.totalIntereses;
    const porcentajeCostoFinanciero = (costoFinancieroTotal / simulation.montoSolicitado) * 100;

    // Transformar cronograma a formato GraphQL
    const cronogramaPagos = schedule.map((pago: any) => ({
      numeroPago: pago.numeroPago,
      montoPago: pago.montoPago,
      capital: pago.capital,
      interes: pago.interes,
      saldoPendiente: pago.saldoPendiente,
      fechaPago: pago.fechaPago,
    }));

    return {
      id: simulation.id,
      montoSolicitado: simulation.montoSolicitado,
      tasaInteresAnual: simulation.tasaInteresAnual,
      plazoMeses: simulation.plazoMeses,
      pagoMensual: simulation.pagoMensual,
      totalIntereses: simulation.totalIntereses,
      totalPagar: simulation.totalPagar,
      fechaSimulacion: simulation.fechaSimulacion,
      cronogramaPagos,
      costoFinancieroTotal,
      porcentajeCostoFinanciero: parseFloat(porcentajeCostoFinanciero.toFixed(2)),
    };
  }

  // ==================== QUERY 2: Solicitud con Análisis de Documentos ====================
  @Query(() => LoanRequestType, {
    description: 'Obtiene una solicitud de préstamo con análisis de documentación y estado detallado'
  })
  async loanRequestWithDocuments(
    @Args('id', { type: () => String }) id: string,
  ): Promise<LoanRequestType> {
    // Obtener datos de la solicitud desde REST API
    const request = await this.restApiService.getRequest(id);
    const documents = await this.restApiService.getDocumentsByRequest(id);

    // Transformación: Calcular relación deuda/ingreso (suponiendo pago mensual estimado)
    const tasaInteresAnual = 12; // 12% por defecto
    const tasaMensual = tasaInteresAnual / 12 / 100;
    const pagoMensualEstimado = 
      request.montoSolicitado * 
      (tasaMensual * Math.pow(1 + tasaMensual, request.plazoMeses)) / 
      (Math.pow(1 + tasaMensual, request.plazoMeses) - 1);
    
    const relacionDeudaIngreso = (pagoMensualEstimado / request.ingresoMensual) * 100;

    // Transformación: Análisis de documentos
    const documentosTransformados = documents.map((doc: any) => ({
      id: doc.id,
      tipoDocumento: doc.tipoDocumento,
      nombreArchivo: doc.nombreArchivo,
      rutaArchivo: doc.rutaArchivo,
      fechaSubida: doc.fechaSubida,
      estado: doc.estado,
      estadoValidacion: doc.estado === 'aprobado' ? 'VALIDADO' : 
                        doc.estado === 'rechazado' ? 'RECHAZADO' : 'PENDIENTE',
      esValido: doc.estado === 'aprobado',
    }));

    const documentosAprobados = documentosTransformados.filter((d: any) => d.esValido).length;
    const documentosPendientes = documentosTransformados.filter((d: any) => 
      d.estadoValidacion === 'PENDIENTE'
    ).length;
    const documentacionCompleta = documentosPendientes === 0 && documentosTransformados.length > 0;

    // Estado detallado con análisis adicional
    let estadoDetallado = request.estado.toUpperCase();
    if (request.estado === 'pendiente' && documentacionCompleta) {
      estadoDetallado = 'PENDIENTE - DOCUMENTACIÓN COMPLETA';
    } else if (request.estado === 'pendiente' && !documentacionCompleta) {
      estadoDetallado = `PENDIENTE - FALTAN ${documentosPendientes} DOCUMENTOS`;
    }

    return {
      id: request.id,
      montoSolicitado: request.montoSolicitado,
      plazoMeses: request.plazoMeses,
      proposito: request.proposito,
      ingresoMensual: request.ingresoMensual,
      estado: request.estado,
      fechaSolicitud: request.fechaSolicitud,
      documentos: documentosTransformados,
      relacionDeudaIngreso: parseFloat(relacionDeudaIngreso.toFixed(2)),
      documentosPendientes,
      documentosAprobados,
      documentacionCompleta,
      estadoDetallado,
    };
  }

  // ==================== QUERY 3: Insights de Aprobación Agregados ====================
  @Query(() => LoanApprovalInsightsType, {
    description: 'Obtiene estadísticas agregadas y recomendaciones de aprobación basadas en todas las solicitudes'
  })
  async loanApprovalInsights(
    @Args('ingresoMensual', { type: () => Int }) ingresoMensual: number,
  ): Promise<LoanApprovalInsightsType> {
    // Obtener todas las solicitudes desde REST API
    const allRequests = await this.restApiService.getAllRequests();

    // Transformación: Calcular estadísticas agregadas
    const totalSolicitudes = allRequests.length;
    const aprobadas = allRequests.filter((r: any) => r.estado === 'aprobado').length;
    const rechazadas = allRequests.filter((r: any) => r.estado === 'rechazado').length;
    const pendientes = allRequests.filter((r: any) => r.estado === 'pendiente').length;

    const tasaAprobacion = totalSolicitudes > 0 ? (aprobadas / totalSolicitudes) * 100 : 0;

    // Calcular monto promedio aprobado
    const solicitudesAprobadas = allRequests.filter((r: any) => r.estado === 'aprobado');
    const montoPromedioAprobado = solicitudesAprobadas.length > 0
      ? solicitudesAprobadas.reduce((sum: number, r: any) => sum + r.montoSolicitado, 0) / solicitudesAprobadas.length
      : 0;

    const estadisticas: ApprovalStatistics = {
      totalSolicitudes,
      aprobadas,
      rechazadas,
      pendientes,
      tasaAprobacion: parseFloat(tasaAprobacion.toFixed(2)),
      montoPromedioAprobado: parseFloat(montoPromedioAprobado.toFixed(2)),
    };

    // Transformación: Generar recomendaciones basadas en ingreso
    const recomendaciones: string[] = [];
    const capacidadPrestamoMaxima = ingresoMensual * 0.35 * 12 * 5; // 35% DTI, 5 años

    if (ingresoMensual >= 5000) {
      recomendaciones.push('Ingreso alto: elegible para préstamos premium con tasas preferenciales');
      recomendaciones.push('Puede calificar para montos de hasta $' + capacidadPrestamoMaxima.toFixed(2));
    } else if (ingresoMensual >= 3000) {
      recomendaciones.push('Ingreso medio: elegible para préstamos estándar');
      recomendaciones.push('Se recomienda mantener DTI por debajo del 35%');
    } else {
      recomendaciones.push('Ingreso moderado: considerar préstamos de menor monto');
      recomendaciones.push('Se sugiere plazo extendido para reducir cuota mensual');
    }

    // Recomendación de plazo
    const plazoRecomendado = ingresoMensual >= 4000 ? 36 : 60;
    recomendaciones.push(`Plazo recomendado: ${plazoRecomendado} meses`);

    // Recomendación basada en tasa de aprobación histórica
    if (tasaAprobacion >= 70) {
      recomendaciones.push('Alta tasa de aprobación histórica: probabilidad favorable');
    } else if (tasaAprobacion >= 50) {
      recomendaciones.push('Tasa de aprobación moderada: asegurar documentación completa');
    } else {
      recomendaciones.push('Tasa de aprobación baja: revisar requisitos cuidadosamente');
    }

    return {
      estadisticas,
      recomendaciones,
      capacidadPrestamoMaxima: parseFloat(capacidadPrestamoMaxima.toFixed(2)),
      plazoRecomendado,
    };
  }
}
