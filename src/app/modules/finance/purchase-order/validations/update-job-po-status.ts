import { JobEntity } from "../../../../../app/modules/project/entities/job.entity";
import { ProjectEntity } from "../../../../../app/modules/project/entities/project.entity";
import { UserEntity } from "../../../../../app/modules/user/entities/user.entity";
import { PurchaseOrder } from "../entities/purchase-order.entity";
import { CurrencyEntity } from "../../../../../app/modules/setting/currency/entities/currency.entity";
import { BadRequestException } from "@nestjs/common";
import { JobPOStatus } from "../../../../../app/modules/project/enums/job-po-status.enum";
import { Transaction } from "sequelize";
import { TaskEntity } from "../../../../../app/modules/project/entities/task.entity";
import { VendorEntity } from "../../../../../app/modules/vendor/entities/vendor.entity";
import { PriceListEntity } from "../../price-list/entities/price-list.entity";


export async function validateAndUpdateJobPOStatus(
  jobId: number,
  transaction?: Transaction,
) {
  const job = await JobEntity.findOne({
    where: { id: jobId },
    include: [
      {
        model: ProjectEntity,
        attributes: ['id', 'name', 'createdById'],
        include: [
          {
            model: UserEntity,
            as: 'createdBy',
            attributes: ['id', 'firstName', 'lastName', 'margin'],
          },
        ],
      },
      {
        model: PurchaseOrder,
        through: { attributes: ['jobPrice'] },
        attributes: ['id', 'code', 'currencyId'],
        include: [
          {
            model: CurrencyEntity,
            attributes: ['id', 'exchangeRate', 'ISOCode'],
          },
        ],
      },
      {
        model: TaskEntity, // assuming job has tasks
        include: [
          {
            model: VendorEntity,
            include: [
              {
                model: PriceListEntity,
                include: [{ model: CurrencyEntity }],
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

  const customPrice = job.customTotalPrice?.price ?? 0;
  const customCurrencyId = job.customTotalPrice?.currencyId ?? null;

  if (!customCurrencyId) {
    throw new BadRequestException(
      `Job customTotalPrice.currency is missing for Job ID ${job.id}`,
    );
  }

  const jobCurrency = await CurrencyEntity.findByPk(customCurrencyId, {
    attributes: ['exchangeRate', 'ISOCode'],
    transaction,
  });

  if (!jobCurrency) {
    throw new BadRequestException(
      `Currency with ID ${customCurrencyId} not found.`,
    );
  }

  const jobPriceInUSD = Number(customPrice) / Number(jobCurrency.exchangeRate);

  const totalVendorCostUSD = (job.tasks || []).reduce((sum, task) => {
    const priceList = task.vendor?.priceList?.[0];
    const vendorCurrency = priceList?.currency;

    if (!vendorCurrency) {
      throw new BadRequestException(
        `Vendor currency not found for task ${task.id}.`,
      );
    }

    const vendorCost = Number(task.vendorCost ?? 0);
    const vendorRate = Number(vendorCurrency.exchangeRate ?? 1);

    return sum + vendorCost / vendorRate;
  }, 0);

  const profitUSD = jobPriceInUSD - totalVendorCostUSD;
  const profitMarginPercentage =
    totalVendorCostUSD > 0 ? (profitUSD * totalVendorCostUSD) : 0;

  const brandManagerMargin = job.project?.createdBy?.margin ?? 25;

  let newStatus: JobPOStatus = job.purchaseOrderStatus;
  const tolerance = 0.1; // USD tolerance

  if (profitMarginPercentage >= brandManagerMargin || Math.abs(profitUSD) <= tolerance) {
    newStatus = JobPOStatus.Confirmed;
  }

  else (
    newStatus = JobPOStatus.Mismatch
  )

  if (job.purchaseOrderStatus !== newStatus) {
    await JobEntity.update(
      { purchaseOrderStatus: newStatus },
      { where: { id: job.id }, transaction },
    );
  }

  return {
    jobId: job.id,
    jobPriceInUSD,
    totalVendorCostUSD,
    profitUSD,
    profitMarginPercentage,
    brandManagerMargin,
    status: newStatus,
  };
}
