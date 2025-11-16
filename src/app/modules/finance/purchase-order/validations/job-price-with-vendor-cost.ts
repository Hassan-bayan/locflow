import { BadRequestException } from "@nestjs/common";
import { UpdateJobDto } from "../../../../../app/modules/project/dto/update-job.dto";
import { JobEntity } from "../../../../../app/modules/project/entities/job.entity";
import { CurrencyEntity } from "../../../../../app/modules/setting/currency/entities/currency.entity";
import { CreatePurchaseOrderDto } from "../dto/create-purchase-order.dto";


export async function validateJobPriceWithJobVendorCost(
    job: JobEntity,
    opts: {
        updateJobDto?: UpdateJobDto;
        createPurchaseOrderDto?: CreatePurchaseOrderDto;
    }
) {
    const { updateJobDto, createPurchaseOrderDto } = opts;

    if (!updateJobDto && !createPurchaseOrderDto) {
        throw new BadRequestException(
            'Either updateJobDto or createPurchaseOrderDto must be provided.'
        );
    }

    if (updateJobDto && createPurchaseOrderDto) {
        throw new BadRequestException(
            'Only one of updateJobDto or createPurchaseOrderDto should be provided.'
        );
    }

    const totalVendorCostUSD = job.tasks.reduce((sum, task) => {
        const priceList = task.vendor?.priceList?.[0];
        const vendorCurrency = priceList?.currency;

        if (!vendorCurrency) {
            throw new BadRequestException(
                `Vendor currency not found for task ${task.id}.`
            );
        }

        const vendorCost = Number(task.vendorCost ?? 0);
        const vendorRate = Number(vendorCurrency.exchangeRate ?? 1);

        return sum + vendorCost / vendorRate;
    }, 0);

    let jobPrice: number | undefined;
    let currencyId: number | undefined;

    if (updateJobDto?.customTotalPrice) {
        jobPrice = updateJobDto.customTotalPrice.price;
        currencyId = updateJobDto.customTotalPrice.currencyId;
    } else if (createPurchaseOrderDto) {
        jobPrice = createPurchaseOrderDto.jobPrice;
        currencyId = createPurchaseOrderDto.currencyId;
    }

    if (!jobPrice || !currencyId) {
        throw new BadRequestException(
            'Job price and currency are required.'
        );
    }

    const jobCurrency = await CurrencyEntity.findByPk(currencyId);
    if (!jobCurrency) {
        throw new BadRequestException(`Job price currency not found (${currencyId})`);
    }

    const jobPriceUSD = Number(jobPrice) / Number(jobCurrency.exchangeRate);

    if (jobPriceUSD <= totalVendorCostUSD) {
        throw new BadRequestException(
            `Job price (${jobPrice} ${jobCurrency.ISOCode}, ≈ ${jobPriceUSD.toFixed(
                2
            )} USD) must be greater than total vendor cost (${totalVendorCostUSD.toFixed(
                2
            )} USD).`
        );
    }
}
