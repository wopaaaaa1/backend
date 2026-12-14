import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AddressesService } from './address.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller(['address', 'addresses'])
export class AddressesController {
  constructor(private addressesService: AddressesService) {}

  @Get()
  async getAll() {
    return this.addressesService.getAll();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.addressesService.findById(+id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.addressesService.createAddress(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.addressesService.updateAddress(+id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.addressesService.deleteAddress(+id);
  }
}