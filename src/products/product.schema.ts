import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ _id: false })
class Price {
  @Prop({ required: true })
  reseller: number;

  @Prop({ required: true })
  uvp: number;

  @Prop()
  discount?: number;
}
export const PriceSchema = SchemaFactory.createForClass(Price);

@Schema({ _id: false })
class Image {
  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  alt: string;
}
export const ImageSchema = SchemaFactory.createForClass(Image);

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  version: string;

  @Prop({ type: [ImageSchema], default: [] })
  images: Image[];

  @Prop({ required: true })
  shortDescription: string;

  @Prop({ required: true })
  longDescription: string;

  @Prop({ type: PriceSchema, required: true })
  price: Price;

  @Prop({ required: true })
  inStock: boolean;

  @Prop({ required: true, default: 0 })
  avgRating: number;

  @Prop({ required: true, default: 0 })
  reviewCount: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index(
  { name: 'text', shortDescription: 'text', longDescription: 'text' },
  { weights: { name: 10, shortDescription: 5, longDescription: 1 } },
);

ProductSchema.index({ inStock: 1, 'price.uvp': 1 });
