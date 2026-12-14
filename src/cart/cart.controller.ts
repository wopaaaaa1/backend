import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CartsService } from './cart.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller(['cart', 'carts'])
export class CartsController {
  constructor(private cartsService: CartsService) {}

  @Get()
  async getAll() {
    return this.cartsService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.cartsService.findById(+id);
  }

  @Get('customer/:customerId')
  async getByCustomer(@Param('customerId') customerId: string) {
    return this.cartsService.findByCustomerId(+customerId);
  }

  @Post()
  async create(@Body() body: { customer_id: number }) {
    return this.cartsService.createCart(body.customer_id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.cartsService.deleteCart(+id);
  }
}