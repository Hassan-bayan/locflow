'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const countResult = await queryInterface.sequelize.query(
      `SELECT COUNT(*) AS count FROM "currencies"`
    );
    const rowCount = parseInt(countResult[0][0].count, 10);

    if (rowCount < 1) {
      const now = new Date();

      const currencies = [
        // 🌍 Africa
        { name: 'Egyptian Pound', symbol: 'EGP', ISOCode: 'EGP', exchangeRate: 48.0 },
        { name: 'Nigerian Naira', symbol: '₦', ISOCode: 'NGN', exchangeRate: 1600.0 },
        { name: 'South African Rand', symbol: 'R', ISOCode: 'ZAR', exchangeRate: 18.5 },
        { name: 'Kenyan Shilling', symbol: 'KSh', ISOCode: 'KES', exchangeRate: 155.0 },
        { name: 'Moroccan Dirham', symbol: 'DH', ISOCode: 'MAD', exchangeRate: 10.0 },
        { name: 'Tunisian Dinar', symbol: 'DT', ISOCode: 'TND', exchangeRate: 3.2 },
        { name: 'Ghanaian Cedi', symbol: '₵', ISOCode: 'GHS', exchangeRate: 15.5 },
        { name: 'Algerian Dinar', symbol: 'دج', ISOCode: 'DZD', exchangeRate: 134.0 },
        { name: 'Comorian Franc', symbol: 'CF', ISOCode: 'KMF', exchangeRate: 450.0 },
        { name: 'Djiboutian Franc', symbol: 'Fdj', ISOCode: 'DJF', exchangeRate: 178.0 },
        { name: 'Libyan Dinar', symbol: 'LD', ISOCode: 'LYD', exchangeRate: 4.9 },
        { name: 'Mauritanian Ouguiya', symbol: 'UM', ISOCode: 'MRU', exchangeRate: 39.0 },
        { name: 'Somali Shilling', symbol: 'Sh', ISOCode: 'SOS', exchangeRate: 57000.0 },
        { name: 'Sudanese Pound', symbol: '£', ISOCode: 'SDG', exchangeRate: 600.0 },

        // 🌍 Europe
        { name: 'Euro', symbol: '€', ISOCode: 'EUR', exchangeRate: 0.93 },
        { name: 'British Pound', symbol: '£', ISOCode: 'GBP', exchangeRate: 0.78 },
        { name: 'Swiss Franc', symbol: 'CHF', ISOCode: 'CHF', exchangeRate: 0.88 },
        { name: 'Norwegian Krone', symbol: 'kr', ISOCode: 'NOK', exchangeRate: 10.8 },
        { name: 'Swedish Krona', symbol: 'kr', ISOCode: 'SEK', exchangeRate: 10.5 },
        { name: 'Polish Zloty', symbol: 'zł', ISOCode: 'PLN', exchangeRate: 4.1 },

        // 🌏 Asia (Full Arabic + South/Central + East)
        { name: 'Japanese Yen', symbol: '¥', ISOCode: 'JPY', exchangeRate: 152.0 },
        { name: 'Chinese Yuan', symbol: '¥', ISOCode: 'CNY', exchangeRate: 7.2 },
        { name: 'Indian Rupee', symbol: '₹', ISOCode: 'INR', exchangeRate: 83.0 },
        { name: 'Saudi Riyal', symbol: '﷼', ISOCode: 'SAR', exchangeRate: 3.75 },
        { name: 'UAE Dirham', symbol: 'د.إ', ISOCode: 'AED', exchangeRate: 3.67 },
        { name: 'Turkish Lira', symbol: '₺', ISOCode: 'TRY', exchangeRate: 34.0 },
        { name: 'Pakistani Rupee', symbol: '₨', ISOCode: 'PKR', exchangeRate: 280.0 },
        { name: 'Bangladeshi Taka', symbol: '৳', ISOCode: 'BDT', exchangeRate: 117.0 },
        { name: 'Afghan Afghani', symbol: '؋', ISOCode: 'AFN', exchangeRate: 72.0 },
        { name: 'Sri Lankan Rupee', symbol: 'Rs', ISOCode: 'LKR', exchangeRate: 300.0 },
        { name: 'Nepalese Rupee', symbol: 'Rs', ISOCode: 'NPR', exchangeRate: 133.0 },
        { name: 'Indonesian Rupiah', symbol: 'Rp', ISOCode: 'IDR', exchangeRate: 16000.0 },
        { name: 'Malaysian Ringgit', symbol: 'RM', ISOCode: 'MYR', exchangeRate: 4.7 },
        { name: 'Philippine Peso', symbol: '₱', ISOCode: 'PHP', exchangeRate: 58.0 },
        { name: 'Singapore Dollar', symbol: 'S$', ISOCode: 'SGD', exchangeRate: 1.35 },
        { name: 'Kazakhstani Tenge', symbol: '₸', ISOCode: 'KZT', exchangeRate: 490.0 },
        { name: 'Uzbekistani Som', symbol: 'so\'m', ISOCode: 'UZS', exchangeRate: 12600.0 },
        { name: 'Tajikistani Somoni', symbol: 'SM', ISOCode: 'TJS', exchangeRate: 10.9 },
        { name: 'Kyrgyzstani Som', symbol: 'сом', ISOCode: 'KGS', exchangeRate: 89.0 },
        { name: 'Azerbaijani Manat', symbol: '₼', ISOCode: 'AZN', exchangeRate: 1.7 },
        { name: 'Iraqi Dinar', symbol: 'ع.د', ISOCode: 'IQD', exchangeRate: 1300.0 },
        { name: 'Jordanian Dinar', symbol: 'JD', ISOCode: 'JOD', exchangeRate: 0.71 },
        { name: 'Kuwaiti Dinar', symbol: 'KD', ISOCode: 'KWD', exchangeRate: 0.31 },
        { name: 'Lebanese Pound', symbol: 'ل.ل', ISOCode: 'LBP', exchangeRate: 89500.0 },
        { name: 'Omani Rial', symbol: '﷼', ISOCode: 'OMR', exchangeRate: 0.38 },
        { name: 'Qatari Riyal', symbol: '﷼', ISOCode: 'QAR', exchangeRate: 3.64 },
        { name: 'Syrian Pound', symbol: '£', ISOCode: 'SYP', exchangeRate: 14500.0 },
        { name: 'Yemeni Rial', symbol: '﷼', ISOCode: 'YER', exchangeRate: 1350.0 },

        // 🌎 North America
        { name: 'US Dollar', symbol: '$', ISOCode: 'USD', exchangeRate: 1.0, default: true },
        { name: 'Canadian Dollar', symbol: '$', ISOCode: 'CAD', exchangeRate: 1.38 },
        { name: 'Mexican Peso', symbol: '$', ISOCode: 'MXN', exchangeRate: 18.0 },

        // 🌎 South America
        { name: 'Brazilian Real', symbol: 'R$', ISOCode: 'BRL', exchangeRate: 5.6 },
        { name: 'Argentine Peso', symbol: '$', ISOCode: 'ARS', exchangeRate: 960.0 },
        { name: 'Chilean Peso', symbol: '$', ISOCode: 'CLP', exchangeRate: 920.0 },
        { name: 'Colombian Peso', symbol: '$', ISOCode: 'COP', exchangeRate: 4200.0 },

        // 🌏 Oceania
        { name: 'Australian Dollar', symbol: '$', ISOCode: 'AUD', exchangeRate: 1.55 },
        { name: 'New Zealand Dollar', symbol: '$', ISOCode: 'NZD', exchangeRate: 1.68 }
      ].map(c => ({ ...c, createdAt: now, updatedAt: now }));

      await queryInterface.bulkInsert('currencies', currencies, {});
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('currencies', null, {});
  }
};
