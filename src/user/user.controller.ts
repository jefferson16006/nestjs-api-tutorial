import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import type { User } from "generated/prisma/client";
import { GetUser } from '../auth/decorator';
import { JwtGuard } from '../auth/guard';
import { EditUserDto } from './dto';
import { UserService } from './user.service';

@UseGuards(JwtGuard)
@Controller('users')
export class UsersController {
	constructor(private userService: UserService) {}

  @Get('me')
	getMe(@GetUser() user: User) {
		return user;
	}

	@Patch()
	editUSer(
		@GetUser('id') userId: number,
		@Body() dto: EditUserDto
	) {
		return this.userService.editUser(userId, dto);
	}
}
