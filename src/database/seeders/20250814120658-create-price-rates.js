'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('price_rates', [
      {
        priceListId: 1,
        unitPrice: '100.50',
        workUnitId: 1,
        sourceLanguageId: 1,
        targetLanguageId: 2,
        serviceId: 1,
        specializationId: 1,
        accountId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        priceListId: 1,
        unitPrice: '200.00',
        workUnitId: 2,
        sourceLanguageId: 2,
        targetLanguageId: 3,
        serviceId: 2,
        specializationId: 2,
        accountId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        priceListId: 2,
        unitPrice: '200.00',
        workUnitId: 2,
        sourceLanguageId: 4,
        targetLanguageId: 1,
        serviceId: 2,
        specializationId: 1,
        accountId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        priceListId: 3,
        unitPrice: '200.00',
        workUnitId: 2,
        sourceLanguageId: 2,
        targetLanguageId: 3,
        serviceId: 2,
        specializationId: 2,
        accountId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        priceListId: 3,
        unitPrice: '200.00',
        workUnitId: 2,
        sourceLanguageId: 1,
        targetLanguageId: 3,
        serviceId: 2,
        specializationId: 1,
        accountId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('price_rates', null, {});
  },
};
