import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { OrderItemsService } from './orderdetails.service';
import { OrderItemsController } from './orderdetails.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [OrderItemsController],
  providers: [OrderItemsService],
  exports: [OrderItemsService],
})
export class OrderItemsModule {}