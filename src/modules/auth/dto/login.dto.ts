import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { UserDto } from '../../users/dto/user.dto.js';

export class LoginDto {
  /** @example "olena.kovalenko@example.com" */
  @IsEmail()
  @MaxLength(254)
  email: string;

  /** @example "Password123!" */
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password: string;
}

export class LoginResponseDto {
  /** JWT to send as `Authorization: Bearer <accessToken>`. */
  accessToken: string;
  /** @example "Bearer" */
  tokenType: 'Bearer';
  /** Token lifetime in seconds. @example 3600 */
  expiresIn: number;
  user: UserDto;
}
