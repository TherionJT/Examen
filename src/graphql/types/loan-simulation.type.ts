import { ObjectType, Field, Float, Int } from '@nestjs/graphql';
import { PaymentScheduleType } from './payment-schedule.type';

@ObjectType()
export class LoanSimulationType {
  @Field(() => String)
  id: string;

  @Field(() => Float)
  montoSolicitado: number;

  @Field(() => Float)
  tasaInteresAnual: number;

  @Field(() => Int)
  plazoMeses: number;

  @Field(() => Float)
  pagoMensual: number;

  @Field(() => Float)
  totalIntereses: number;

  @Field(() => Float)
  totalPagar: number;

  @Field()
  fechaSimulacion: string;

  @Field(() => [PaymentScheduleType])
  cronogramaPagos: PaymentScheduleType[];

  // Campos de transformación/análisis
  @Field(() => Float)
  costoFinancieroTotal: number;

  @Field(() => Float)
  porcentajeCostoFinanciero: number;
}
