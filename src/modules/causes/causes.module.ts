import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CausesController } from './causes.controller';
import { CausesService } from './causes.service';
import { Cause } from './cause.entity';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [
    TypeOrmModule.forFeature([Cause]),
    MulterModule.register({
      dest: './uploads',
    }),
  ],
  controllers: [CausesController],
  providers: [CausesService],
  exports: [CausesService],
})
export class CausesModule {}