import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CartItemsService } from './cart-items.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller(['cart_items', 'cart-items'])
export class CartItemsController {
  constructor(private cartItemsService: CartItemsService) {}

  @Get()
  async getAll() {
    return this.cartItemsService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.cartItemsService.findById(+id);
  }

  @Post()
  async create(@Body() body: { cart_id: number; variant_id: number; quantity: number }) {
    return this.cartItemsService.createCartItem(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: { quantity?: number; variant_id?: number }) {
    return this.cartItemsService.updateCartItem(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.cartItemsService.deleteCartItem(+id);
  }
}