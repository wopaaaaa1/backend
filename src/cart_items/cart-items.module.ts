import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { CartItemsService } from './cart-items.service';
import { CartItemsController } from './cart-items.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [CartItemsController],
  providers: [CartItemsService],
  exports: [CartItemsService],
})
export class CartItemsModule {}