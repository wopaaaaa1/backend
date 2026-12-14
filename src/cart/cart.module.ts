import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { CartsService } from './cart.service';
import { CartsController } from './cart.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [CartsController],
  providers: [CartsService],
  exports: [CartsService],
})
export class CartsModule {}