import { Transaction } from "sequelize";
import { JobEntity } from "../../../project/entities/job.entity";
import { CurrencyEntity } from "../../../setting/currency/entities/currency.entity";
import { BadRequestException } from "@nestjs/common";
import { TaskEntity } from "../../../project/entities/task.entity";
import { VendorEntity } from "../../../vendor/entities/vendor.entity";
import { PriceListEntity } from "../../price-list/entities/price-list.entity";



export async function validatePurchaseOrderTotalPriceWithVendorCost(
  tenantId: number,
  jobId: number,
  poTotalPrice: number,
  poCurrencyId: number,
  transaction?: Transaction,
): Promise<JobEntity | null> {
  if (!jobId) return null;

  const poCurrency = await CurrencyEntity.findOne({
    where: { id: poCurrencyId },
    attributes: ['id', 'ISOCode', 'exchangeRate'],
    transaction,
  });

  if (!poCurrency) {
    throw new BadRequestException(
      `Purchase Order currency (ID: ${poCurrencyId}) not found.`,
    );
  }

  const job = await JobEntity.findOne({
    where: { id: jobId, tenantId },
    include: [
      {
        model: TaskEntity,
        as: 'tasks',
        attributes: ['id', 'vendorCost'],
        include: [
          {
            model: VendorEntity,
            include: [
              {
                model: PriceListEntity,
                as: 'priceList',
                where: { active: true },
                required: false,
                include: [
                  {
                    model: CurrencyEntity,
                    as: 'currency',
                    attributes: ['exchangeRate', 'ISOCode'],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    transaction,
  });

  if (!job) {
    throw new BadRequestException(`Job with ID ${jobId} not found.`);
  }

  const totalVendorCostInUSD = job.tasks.reduce((sum, task) => {
    if (task.vendorCost === null || task.vendorCost === undefined) {
      throw new BadRequestException(
        `Vendor cost for task ID ${task.id} is not calculated yet as vendor is not assigned to save its cost.`,
      );
    }

    const vendor = task.vendor;
    const priceList = vendor?.priceList?.[0];
    const vendorCurrency = priceList?.currency;

    const vendorExchangeRate = parseFloat(
      vendorCurrency?.exchangeRate?.toString() || '1',
    );

    const vendorCost = parseFloat(task.vendorCost?.toString() || '0');

    const vendorCostInUSD = vendorCost / vendorExchangeRate;

    return sum + vendorCostInUSD;
  }, 0);

  const poExchangeRate = parseFloat(poCurrency.exchangeRate?.toString() || '1');
  const poTotalPriceInUSD = poTotalPrice / poExchangeRate;

  if (poTotalPriceInUSD <= totalVendorCostInUSD) {
    throw new BadRequestException(
      `Purchase Order total price (${poTotalPrice} ${poCurrency.ISOCode}, ≈ ${poTotalPriceInUSD.toFixed(
        2,
      )} USD) must be greater than the total vendor cost (${totalVendorCostInUSD.toFixed(
        2,
      )} USD) after currency conversion.`,
    );
  }

  return job;
}