import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product } from './product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  async findNewest(limit = 10) {
    return this.productModel
      .find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async findTopRated(limit = 10) {
    return this.productModel
      .find()
      .sort({ avgRating: -1, reviewCount: -1, createdAt: -1, _id: -1 })
      .limit(limit)
      .lean()
      .exec();
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    const product = await this.productModel.findById(id).lean().exec();
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async list(options: {
    sort?: 'newest' | 'top-rated';
    page?: number;
    limit?: number;
  }) {
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 20;
    const skip = (page - 1) * limit;
    const sort: Record<string, 1 | -1 | { $meta: 'textScore' }> =
      options.sort === 'top-rated'
        ? { avgRating: -1, reviewCount: -1, createdAt: -1, _id: -1 }
        : { createdAt: -1, _id: -1 };

    const [items, total] = await Promise.all([
      this.productModel.find().sort(sort).skip(skip).limit(limit).lean().exec(),
      this.productModel.countDocuments().exec(),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async search(options: { q: string; page?: number; limit?: number }) {
    const page = options.page && options.page > 0 ? options.page : 1;
    const limit = options.limit && options.limit > 0 ? options.limit : 20;
    const skip = (page - 1) * limit;

    const query = {
      $text: { $search: options.q },
    };

    const [items, total] = await Promise.all([
      this.productModel
        .find(query, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' }, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.productModel.countDocuments(query).exec(),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
