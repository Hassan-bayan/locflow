import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ResponseInterceptor } from './shared/interceptors/response.interceptor';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { SettingModule } from './modules/setting/setting.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { UserModule } from './modules/user/user.module';
import { ClientModule } from './modules/client/client.module';
import { ProjectModule } from './modules/project/project.module';
import { VendorModule } from './modules/vendor/vendor.module';
import { QuotationModule } from './modules/quotation/quotation.module';
import { QuoteModule } from './modules/quote/quote.module';
import { EnvModule } from './shared/config/env/env.module';
import { DbModule } from './shared/config/db/db.module';
import { FileManagerModule } from './modules/file-manager/file-manager.module';
import { FinanceModule } from './modules/finance/finance.module';
import { HttpLoggerMiddleware } from './shared/middlewares/http-logger.middleware';
import { RequestModule } from './modules/request/request.module';

@Module({
  imports: [
    EnvModule,
    DbModule,
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 10,
      },
    ]),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads/',
    }),
    AuthModule,
    TenantModule,
    UserModule,
    SettingModule,
    ClientModule,
    VendorModule,
    ProjectModule,
    QuotationModule,
    QuoteModule,
    FileManagerModule,
    FinanceModule,
    RequestModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    ConfigService,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HttpLoggerMiddleware).forRoutes('*');
  }
}
