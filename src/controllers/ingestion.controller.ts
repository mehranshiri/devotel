import { Controller, Post } from '@nestjs/common';
import { IngestionService } from '../services/ingestion.service';

@Controller('admin/ingest')
export class IngestionController {
  constructor(private readonly ingestion: IngestionService) {}

  @Post()
  trigger() {
    return this.ingestion.ingest();
  }
}
