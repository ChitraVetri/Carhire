import { Controller, Post, UseInterceptors, UploadedFile, Request, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../user/jwt-auth.guard';
import { FileUploadService } from './file-upload.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @UseGuards(JwtAuthGuard)
  @Post('profile-picture')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfilePicture(@Request() req, @UploadedFile() file: Express.Multer.File) {
    return this.fileUploadService.saveProfilePicture(req.user.id, file);
  }
}
