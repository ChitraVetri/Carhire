import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuoteRequest } from './quote.entity';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';
import { User } from '../user/user.entity';

@Injectable()
export class QuoteService {
  constructor(
    @InjectRepository(QuoteRequest)
    private readonly quoteRequestRepository: Repository<QuoteRequest>,
  ) {}

  async create(createQuoteRequestDto: CreateQuoteRequestDto, user: User): Promise<QuoteRequest> {
    const quoteRequest = this.quoteRequestRepository.create({
      ...createQuoteRequestDto,
      user,
    });
    return this.quoteRequestRepository.save(quoteRequest);
  }

  async findAllForUser(user: User): Promise<QuoteRequest[]> {
    return this.quoteRequestRepository.find({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' },
    });
  }
}
