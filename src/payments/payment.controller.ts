import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Get()
  async getAll() {
    return this.paymentsService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.paymentsService.findById(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.paymentsService.createPayment(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.paymentsService.updatePayment(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.paymentsService.deletePayment(+id);
  }
}