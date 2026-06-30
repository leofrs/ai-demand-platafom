// backend/src/auth/auth.module.ts
import { Module, Global } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { loadEnvFile } from 'node:process';

loadEnvFile();

@Global() // Permite usar o JwtService em toda a aplicação
@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [JwtModule], // Exportamos para que o AuthGuard funcione em outros módulos
})
export class AuthModule {}
