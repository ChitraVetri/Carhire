import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UploadsController } from './uploads.controller';
import { FileUploadService } from './file-upload.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    MulterModule.register({
      dest: './uploads',
    }),
    UserModule, // Import UserModule to use UserService
  ],
  controllers: [UploadsController],
  providers: [FileUploadService],
})
export class UploadsModule {}
