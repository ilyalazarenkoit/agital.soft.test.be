import { IsEmail, IsString, MinLength, IsDateString } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsDateString()
  birth: string; // YYYY-MM-DD

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}
