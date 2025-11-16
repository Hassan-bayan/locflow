import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CurrencyEntity } from './entities/currency.entity';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class CurrencyExchangeService {
    private readonly logger = new Logger(CurrencyExchangeService.name);

    private readonly BASE_CURRENCY = 'USD';

    private readonly API_URL = 'https://api.exchangerate-api.com/v4/latest';

    constructor(
        @InjectModel(CurrencyEntity)
        private currencyModel: typeof CurrencyEntity,
        private readonly httpService: HttpService,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_1AM)
    async updateExchangeRatesScheduled() {
        this.logger.log('Starting scheduled exchange rate update');
        await this.updateExchangeRates();
    }

    async updateExchangeRates(): Promise<void> {
        try {
            const currencies = await this.currencyModel.findAll({
                where: { active: true },
                attributes: ['id', 'ISOCode', 'exchangeRate'],
            });

            if (currencies.length === 0) {
                this.logger.warn('No active currencies found');
                return;
            }

            const rates = await this.fetchExchangeRates();

            const updatePromises = currencies.map(async (currency) => {
                try {
                    const newRate = rates[currency.ISOCode];

                    if (!newRate) {
                        this.logger.warn(
                            `No exchange rate found for ${currency.ISOCode} (ID: ${currency.id})`,
                        );
                        return;
                    }

                    const oldRate = parseFloat(currency.exchangeRate.toString());

                    if (Math.abs(newRate - oldRate) > 0.0001) {
                        await currency.update({ exchangeRate: newRate });

                        // Store in history
                        // await this.exchangeRateHistoryModel.create({
                        //     currencyId: currency.id,
                        //     rate: newRate,
                        //     previousRate: oldRate,
                        //     date: new Date(),
                        // });

                        this.logger.log(
                            `Updated ${currency.ISOCode}: ${oldRate} -> ${newRate}`,
                        );
                    }
                } catch (error) {
                    this.logger.error(
                        `Failed to update currency ${currency.ISOCode} (ID: ${currency.id}): ${error.message}`,
                    );
                }
            });

            await Promise.all(updatePromises);
            this.logger.log('Exchange rate update completed successfully');
        } catch (error) {
            this.logger.error('Failed to update exchange rates', error.stack);
            throw error;
        }
    }

    private async fetchExchangeRates(): Promise<Record<string, number>> {
        try {
            const url = `${this.API_URL}/${this.BASE_CURRENCY}`;
            const response = await firstValueFrom(
                this.httpService.get(url, {
                    timeout: 10000,
                }),
            );

            if (!response.data || !response.data.rates) {
                throw new Error('Invalid response from exchange rate API');
            }

            return response.data.rates;
        } catch (error) {
            this.logger.error('Failed to fetch exchange rates', error.stack);
            throw error;
        }
    }

    async manualUpdate(): Promise<{ success: boolean; message: string }> {
        try {
            await this.updateExchangeRates();
            return {
                success: true,
                message: 'Exchange rates updated successfully',
            };
        } catch (error) {
            return {
                success: false,
                message: `Failed to update exchange rates: ${error.message}`,
            };
        }
    }

    async getExchangeRate(isoCode: string): Promise<number | null> {
        try {
            const rates = await this.fetchExchangeRates();
            return rates[isoCode] || null;
        } catch (error) {
            this.logger.error(`Failed to get exchange rate for ${isoCode}`, error);
            return null;
        }
    }
}