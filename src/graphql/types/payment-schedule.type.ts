import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class PaymentScheduleType {
  @Field(() => Int)
  numeroPago: number;

  @Field(() => Float)
  montoPago: number;

  @Field(() => Float)
  capital: number;

  @Field(() => Float)
  interes: number;

  @Field(() => Float)
  saldoPendiente: number;

  @Field()
  fechaPago: string;
}
