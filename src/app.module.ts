import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { CustomersModule } from './customers/customer.module';
import { ProductsModule } from './products/product.module';
import { OrdersModule } from './orders/order.module';
import { OrderItemsModule } from './orderdetails/orderdetails.module';
import { CartItemsModule } from './cart_items/cart-items.module';
import { AddressesModule } from './address/address.module';
import { CategoriesModule } from './categories/category.module';
import { ProductVariantsModule } from './variant/variant.module';

 @Module({
   imports: [DatabaseModule, UsersModule, AuthModule, CustomersModule, ProductsModule, OrdersModule, OrderItemsModule, CartItemsModule, AddressesModule, CategoriesModule, ProductVariantsModule],
 })

export class AppModule {}