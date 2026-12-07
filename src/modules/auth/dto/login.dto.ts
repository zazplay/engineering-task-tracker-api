import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { UserDto } from '../../users/dto/user.dto.js';

export class LoginDto {
  /** @example "andrii.melnyk@example.com" */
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
  /**
   * JWT to send as `Authorization: Bearer <accessToken>`.
   * @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMTExMTExMS0xMTExLTQxMTEtODExMS0wMDAwMDAwMDAwMDIifQ.signature"
   */
  accessToken: string;
  /** @example "Bearer" */
  tokenType: 'Bearer';
  /** Token lifetime in seconds. @example 3600 */
  expiresIn: number;
  user: UserDto;
}
