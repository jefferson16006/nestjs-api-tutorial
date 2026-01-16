import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { BookmarkModule } from './bookmark/bookmark.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersController } from './user/user.controller';

@Module({
  imports: [
    ConfigModule.forRoot({}),
    AuthModule,
    UserModule,
    BookmarkModule,
    PrismaModule
  ],
  controllers: [UsersController],
})
export class AppModule {}
