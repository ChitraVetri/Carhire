import { Controller, Get, Post, Body, UseGuards, Request, ValidationPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../user/jwt-auth.guard';
import { QuoteService } from './quote.service';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';

@Controller('quotes')
export class QuoteController {
  constructor(private readonly quoteService: QuoteService) {}

  @UseGuards(JwtAuthGuard)
  @Post('request')
  create(@Body(new ValidationPipe()) createQuoteRequestDto: CreateQuoteRequestDto, @Request() req) {
    return this.quoteService.create(createQuoteRequestDto, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAllForUser(@Request() req) {
    return this.quoteService.findAllForUser(req.user);
  }
}
