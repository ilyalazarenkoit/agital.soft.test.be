import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class SearchProductsQueryDto {
  @IsString()
  q: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
