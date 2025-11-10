import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuoteRequest } from './quote.entity';
import { QuoteController } from './quote.controller';
import { QuoteService } from './quote.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([QuoteRequest]), UserModule],
  controllers: [QuoteController],
  providers: [QuoteService],
})
export class QuoteModule {}
