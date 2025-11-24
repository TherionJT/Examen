import { Injectable } from '@nestjs/common';

/**
 * Servicio de lógica de negocio para validación de solicitudes

 * RESPONSABILIDAD: Solo validaciones y reglas de aprobación
 */
@Injectable()
export class LoanApprovalService {
  /**
   * Evalúa si una solicitud cumple con los criterios mínimos de aprobación

   * Criterios:
   * - Ingreso mensual mínimo: 1,500
   * - DTI máximo: 40%
   * - Años de empleo mínimo: 1
   * - Tipo de empleo: permanent o self_employed
   */
  evaluateApproval(
    requestedAmount: number,
    months: number,
    monthlyIncome: number,
    monthlyPayment: number,
    yearsEmployed: number,
    employmentType: string,
  ): {
    approved: boolean;
    reasons: string[];
    suggestedAmount?: number;
  } {
    const reasons: string[] = [];
    let approved = true;

    // Validar ingreso mínimo
    if (monthlyIncome < 1500) {
      approved = false;
      reasons.push('Ingreso mensual insuficiente (mínimo 1,500)');
    }

    // Validar DTI
    const dti = (monthlyPayment / monthlyIncome) * 100;
    if (dti > 40) {
      approved = false;
      reasons.push(`DTI muy alto (${dti.toFixed(2)}%, máximo 40%)`);
    }

    // Validar años de empleo
    if (yearsEmployed < 1) {
      approved = false;
      reasons.push('Requiere al menos 1 año de empleo');
    }

    // Validar tipo de empleo
    if (employmentType === 'unemployed' || employmentType === 'temporary') {
      approved = false;
      reasons.push('Tipo de empleo no elegible');
    }

    // Si no cumple DTI, sugerir monto ajustado
    let suggestedAmount: number | undefined;
    if (dti > 40 && monthlyIncome >= 1500) {
      const maxMonthlyPayment = monthlyIncome * 0.4;
      suggestedAmount = Math.floor(
        (maxMonthlyPayment * months) / 1.15 / 100,
      ) * 100;
    }

    if (approved) {
      reasons.push('Solicitud cumple todos los criterios');
    }

    return {
      approved,
      reasons,
      suggestedAmount,
    };
  }

  /**
   * Calcula el monto máximo que puede ser aprobado según ingreso
   */
  calculateMaxApprovedAmount(
    monthlyIncome: number,
    months: number,
  ): number {
    const maxMonthlyPayment = monthlyIncome * 0.4; // 40% DTI
    const monthlyRate = 0.15 / 12;
    
    // Fórmula inversa: P = M * [(1+r)^n - 1] / [r(1+r)^n]
    const maxLoan =
      (maxMonthlyPayment * (Math.pow(1 + monthlyRate, months) - 1)) /
      (monthlyRate * Math.pow(1 + monthlyRate, months));
    
    return Math.floor(maxLoan / 100) * 100; // Redondear a centenas
  }

  /**
   * Determina el estado siguiente en el workflow de aprobación
   */
  getNextStatus(
    currentStatus: string,
    action: 'approve' | 'reject' | 'review',
  ): string {
    const workflow: Record<string, Record<string, string>> = {
      pending: {
        review: 'in_review',
        approve: 'approved',
        reject: 'rejected',
      },
      in_review: {
        approve: 'approved',
        reject: 'rejected',
        review: 'in_review',
      },
    };

    return workflow[currentStatus]?.[action] || currentStatus;
  }

  /**
   * Valida si una transición de estado es permitida
   */
  isStatusTransitionValid(currentStatus: string, newStatus: string): boolean {
    const validTransitions: Record<string, string[]> = {
      pending: ['in_review', 'approved', 'rejected'],
      in_review: ['approved', 'rejected'],
      approved: [], // No se puede cambiar una vez aprobado
      rejected: [], // No se puede cambiar una vez rechazado
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }

  /**
   * Calcula el score de riesgo (0-100, menor es mejor)
   */
  calculateRiskScore(
    monthlyIncome: number,
    monthlyPayment: number,
    yearsEmployed: number,
    employmentType: string,
  ): number {
    let score = 50; // Base score

    // DTI factor (30 puntos)
    const dti = (monthlyPayment / monthlyIncome) * 100;
    if (dti < 20) score -= 15;
    else if (dti < 30) score -= 5;
    else if (dti < 40) score += 0;
    else score += 30;

    // Años de empleo (20 puntos)
    if (yearsEmployed >= 5) score -= 10;
    else if (yearsEmployed >= 3) score -= 5;
    else if (yearsEmployed >= 1) score += 0;
    else score += 20;

    // Tipo de empleo (20 puntos)
    if (employmentType === 'permanent') score -= 10;
    else if (employmentType === 'self_employed') score += 5;
    else if (employmentType === 'temporary') score += 15;
    else score += 30;

    return Math.max(0, Math.min(100, score));
  }
}
