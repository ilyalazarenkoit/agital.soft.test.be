import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class CatalogQueryDto {
  @IsOptional()
  @IsIn(['newest', 'top-rated'])
  sort?: 'newest' | 'top-rated';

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
