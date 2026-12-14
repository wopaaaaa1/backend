import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { ProductVariantsService } from './variant.service';
import { ProductVariantsController } from './variant.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [ProductVariantsController],
  providers: [ProductVariantsService],
  exports: [ProductVariantsService],
})
export class ProductVariantsModule {}