import { IsInt, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @IsString()
  name: string;

  @IsString()
  text: string;

  @IsInt()
  @Min(1)
  @Max(5)
  stars: number;
}
