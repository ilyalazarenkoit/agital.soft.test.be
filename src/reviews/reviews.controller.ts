import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { GetReviewsQueryDto } from './dto/get-reviews.query.dto';

@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  async getReviews(
    @Param('productId') productId: string,
    @Query() query: GetReviewsQueryDto,
  ) {
    return this.reviewsService.findByProduct(productId, {
      stars: query.stars,
      page: query.page,
      limit: query.limit,
    });
  }

  @Post()
  async createReview(
    @Param('productId') productId: string,
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.reviewsService.create(productId, createReviewDto);
  }
}
