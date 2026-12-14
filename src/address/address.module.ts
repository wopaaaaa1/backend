import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AddressesService } from './address.service';
import { AddressesController } from './address.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
  ],
  controllers: [AddressesController],
  providers: [AddressesService],
  exports: [AddressesService],
})
export class AddressesModule {}