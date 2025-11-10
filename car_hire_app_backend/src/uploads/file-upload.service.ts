import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service';

@Injectable()
export class FileUploadService {
  constructor(private readonly userService: UserService) {}

  async saveProfilePicture(userId: string, file: Express.Multer.File): Promise<any> {
    const profilePictureUrl = `/uploads/${file.filename}`;
    await this.userService.updateProfile(userId, { profilePictureUrl });
    return { profilePictureUrl };
  }
}
