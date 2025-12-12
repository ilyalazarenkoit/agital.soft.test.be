import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review } from './review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModel: Model<Review>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async findByProduct(
    productId: string,
    options: { stars?: number; page?: number; limit?: number },
  ) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException(`Product with ID "${productId}" not found`);
    }

    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 10;
    const skip = (page - 1) * limit;

    const query: { productId: Types.ObjectId; stars?: number } = {
      productId: new Types.ObjectId(productId),
    };

    if (options.stars) {
      query.stars = options.stars;
    }

    const [items, total] = await Promise.all([
      this.reviewModel
        .find(query)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.reviewModel.countDocuments(query).exec(),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findAllByProduct(productId: string, limit?: number) {
    if (!Types.ObjectId.isValid(productId)) {
      return [];
    }

    const query = this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .sort({ createdAt: -1, _id: -1 });

    if (limit && limit > 0) {
      query.limit(limit);
    }

    return query.lean().exec();
  }

  async create(
    productId: string,
    createReviewDto: CreateReviewDto,
    userId?: string,
  ) {
    if (!Types.ObjectId.isValid(productId)) {
      throw new NotFoundException(`Product with ID "${productId}" not found`);
    }

    const productObjectId = new Types.ObjectId(productId);
    const userObjectId = userId ? new Types.ObjectId(userId) : undefined;

    const review = await this.reviewModel.create({
      productId: productObjectId,
      userId: userObjectId,
      name: createReviewDto.name,
      stars: createReviewDto.stars,
      text: createReviewDto.text,
    });

    // Recalculate avgRating and reviewCount for the product
    const stats = await this.reviewModel.aggregate([
      { $match: { productId: productObjectId } },
      {
        $group: {
          _id: '$productId',
          avgRating: { $avg: '$stars' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0 && stats[0]) {
      const Product = this.connection.model('Product');
      const stat = stats[0] as { avgRating: number; reviewCount: number };
      await Product.updateOne(
        { _id: productObjectId },
        {
          avgRating: Math.round(stat.avgRating * 10) / 10, // Round to 1 decimal
          reviewCount: stat.reviewCount,
        },
      );
    }

    const savedReview = await this.reviewModel
      .findById(review._id)
      .lean()
      .exec();

    // Get updated product stats
    const Product = this.connection.model('Product');
    const product = (await Product.findById(productObjectId).lean().exec()) as {
      avgRating?: number;
    } | null;

    return {
      ok: true,
      review: savedReview,
      newAvgRating: product?.avgRating || 0,
    };
  }
}
