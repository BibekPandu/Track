import { Injectable } from '@nestjs/common';
import { OverviewRepository } from './overview.repository.js';

@Injectable()
export class OverviewService {
  constructor(private readonly repo: OverviewRepository) {}

  get() {
    return this.repo.counts();
  }
}
