import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { LabsService } from './labs.service';

@Controller('labs')
export class LabsController {
  constructor(private readonly labsService: LabsService) {}

  @Get()
  list() {
    return this.labsService.list();
  }

  @Get(':id/manifest')
  async getManifest(@Param('id') id: string) {
    const manifest = await this.labsService.getManifest(id);
    if (!manifest) throw new NotFoundException('Lab not found');
    return manifest;
  }
}
