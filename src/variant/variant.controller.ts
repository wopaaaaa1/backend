import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ProductVariantsService } from './variant.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller(['variant', 'product-variants'])
export class ProductVariantsController {
  constructor(private variantsService: ProductVariantsService) {}

  @Get()
  async getAll() {
    return this.variantsService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.variantsService.findById(+id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: any) {
    return this.variantsService.createVariant(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.variantsService.updateVariant(+id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.variantsService.deleteVariant(+id);
  }
}