import { Controller, Get } from '@nestjs/common';
import { RequirePermissions } from '../../common/decorators/auth.decorators.js';
import { OverviewService } from './overview.service.js';

@Controller('admin/overview')
export class OverviewController {
  constructor(private readonly overview: OverviewService) {}

  @RequirePermissions('dashboard:access')
  @Get()
  get() {
    return this.overview.get();
  }
}
