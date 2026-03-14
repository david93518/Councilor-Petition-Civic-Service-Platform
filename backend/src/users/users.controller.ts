import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermissions } from '../auth/permissions.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('users.read')
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @UseGuards(PermissionsGuard)
  @RequirePermissions('users.create')
  create(
    @Body()
    body: {
      email: string;
      password: string;
      name: string;
      phone?: string;
      roleIds?: number[];
      permissionIds?: number[];
    },
  ) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('users.update')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; phone?: string; permissionIds?: number[] },
  ) {
    return this.usersService.update(id, body);
  }

  @Patch(':id/password')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('users.update')
  resetPassword(@Param('id') id: string, @Body() body: { newPassword: string }) {
    return this.usersService.resetPassword(id, body.newPassword);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @RequirePermissions('users.delete')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
