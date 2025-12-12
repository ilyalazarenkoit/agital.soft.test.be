import { Controller, Get, Query, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { GetProductsQueryDto } from './dto/get-products.query.dto';
import { CatalogQueryDto } from './dto/catalog.query.dto';
import { SearchProductsQueryDto } from './dto/search-products.query.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('home')
  async getHomeProducts(@Query() query: GetProductsQueryDto) {
    const limit = query.limit ?? 10;
    const [newest, topRated] = await Promise.all([
      this.productsService.findNewest(limit),
      this.productsService.findTopRated(limit),
    ]);
    return { newest, topRated };
  }

  @Get()
  async getCatalog(@Query() query: CatalogQueryDto) {
    return this.productsService.list({
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get('search')
  async search(@Query() query: SearchProductsQueryDto) {
    return this.productsService.search({
      q: query.q,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get(':id')
  async getProduct(@Param('id') id: string) {
    return this.productsService.findById(id);
  }
}
