import { Module } from '@nestjs/common';
import { CalculationUnitModule } from './calculation-unit/calculation-unit.module';
import { CurrencyModule } from './currency/currency.module';
import { LanguageModule } from './language/language.module';
// import { PaymentMethodModule } from './payment-method/payment-method.module';
// import { SourceModule } from './source/source.module';
import { ContactModule } from './contact/contact.module';
import { LookupModule } from './lookup/lookup.module';
import { ServiceModule } from './service/service.module';
import { CustomFieldsModule } from './custom-fields/custom-fields.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [
    CalculationUnitModule,
    CurrencyModule,
    LanguageModule,
    // PaymentMethodModule,
    // SourceModule,
    ContactModule,
    LookupModule,
    ServiceModule,
    CustomFieldsModule,
    SearchModule,
  ],
  providers: [],
  controllers: [],
})
export class SettingModule {}
