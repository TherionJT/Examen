import { Injectable, HttpException } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class RestApiService {
  private readonly axiosInstance: AxiosInstance;
  private readonly baseUrl = 'http://localhost:3000';

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // ==================== SIMULACIONES ====================
  async getSimulation(id: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(`/loan/simulations/${id}`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener simulación',
        error.response?.status || 500,
      );
    }
  }

  async getAllSimulations(): Promise<any[]> {
    try {
      const response = await this.axiosInstance.get('/loan/simulations');
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener simulaciones',
        error.response?.status || 500,
      );
    }
  }

  async getSimulationSchedule(id: string): Promise<any[]> {
    try {
      const response = await this.axiosInstance.get(`/loan/simulations/${id}/payment-schedules`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener cronograma',
        error.response?.status || 500,
      );
    }
  }

  // ==================== SOLICITUDES ====================
  async getRequest(id: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(`/loan/requests/${id}`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener solicitud',
        error.response?.status || 500,
      );
    }
  }

  async getAllRequests(): Promise<any[]> {
    try {
      const response = await this.axiosInstance.get('/loan/requests');
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener solicitudes',
        error.response?.status || 500,
      );
    }
  }

  async getRequestsByStatus(estado: string): Promise<any[]> {
    try {
      const response = await this.axiosInstance.get(`/loan/requests/estado/${estado}`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener solicitudes por estado',
        error.response?.status || 500,
      );
    }
  }

  // ==================== DOCUMENTOS ====================
  async getDocument(id: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(`/loan/documents/${id}/detail`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener documento',
        error.response?.status || 500,
      );
    }
  }

  async getDocumentsByRequest(solicitudId: string): Promise<any[]> {
    try {
      const response = await this.axiosInstance.get(`/loan/requests/${solicitudId}/documents`);
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al obtener documentos',
        error.response?.status || 500,
      );
    }
  }

  // ==================== ANÁLISIS/CÁLCULOS ====================
  async calculateAffordability(ingresoMensual: number, montoSolicitado: number, plazoMeses: number): Promise<any> {
    try {
      const response = await this.axiosInstance.post('/loan/analizar-capacidad', {
        ingresoMensual,
        montoSolicitado,
        plazoMeses,
      });
      return response.data;
    } catch (error: any) {
      throw new HttpException(
        error.response?.data?.message || 'Error al analizar capacidad',
        error.response?.status || 500,
      );
    }
  }
}
