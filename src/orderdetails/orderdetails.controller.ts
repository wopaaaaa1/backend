import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { OrderItemsService } from './orderdetails.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller(['orderdetails', 'order-items'])
export class OrderItemsController {
  constructor(private orderItemsService: OrderItemsService) {}

  @Get()
  async getAll() {
    return this.orderItemsService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.orderItemsService.findById(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.orderItemsService.createOrderItem(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.orderItemsService.updateOrderItem(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.orderItemsService.deleteOrderItem(+id);
  }
}