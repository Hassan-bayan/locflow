'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      // Helper function to check if table exists
      const tableExists = async (tableName) => {
        try {
          await queryInterface.sequelize.query(
            `SELECT 1 FROM ${tableName} LIMIT 1`,
            { type: Sequelize.QueryTypes.SELECT, transaction },
          );
          return true;
        } catch (error) {
          return false;
        }
      };

      // Check if vendors table exists
      if (await tableExists('vendors')) {
        const now = new Date();

        // Enhanced vendor data with correct schema
        const vendors = [
          {
            id: 1,
            uuid: '550e8400-e29b-41d4-a716-446655440001',
            userId: null,
            name: 'Ahmed Hassan',
            countryId: 5, // Egypt
            email: 'ahmed.hassan@example.com',
            position: 'Legal Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+20123456789',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Net 30 days from invoice date. Late payments subject to 2% monthly interest. Preferred payment via bank transfer or PayPal.',
            bankDetails: JSON.stringify({
              fullName: 'Ahmed Hassan',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Professional legal translator with 8+ years of experience specializing in contract law and international agreements. Fluent in Arabic, English, and French.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 2,
            uuid: '550e8400-e29b-41d4-a716-446655440002',
            userId: null,
            name: 'Sarah Smith',
            countryId: 6, // UK
            email: 'sarah.smith@example.com',
            position: 'Medical Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+441234567890',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment due within 14 days of invoice. Early payment discount of 2% if paid within 7 days. Accepts BACS transfers and PayPal.',
            bankDetails: JSON.stringify({
              fullName: 'Sarah Smith',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Medical transslation specialist with PhD in Medical Sciences. Expert in pharmaceutical documentation and clinical trial translations.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 3,
            uuid: '550e8400-e29b-41d4-a716-446655440003',
            userId: null,
            name: 'Legal Translation Inc.',
            email: 'legal@example.com',
            countryId: 5, // USA
            position: 'Translation Company',
            status: 'active',
            type: 'Company',
            contactNumber: '+1234567890',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Net 45 days from invoice date. Corporate clients qualify for extended payment terms. Wire transfers preferred for international payments.',
            bankDetails: JSON.stringify({
              fullName: 'Legal Translation Inc.',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Full-service legal translation company serving Fortune 500 clients. Specializes in international law, patents, and regulatory compliance.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 4,
            uuid: '550e8400-e29b-41d4-a716-446655440004',
            userId: null,
            name: 'Maria Rodriguez',
            countryId: 6, // Spain
            email: 'maria@example.com',
            position: 'Technical Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+34123456789',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment within 21 days of invoice. SEPA transfers preferred. Late payment fees apply after 30 days.',
            bankDetails: JSON.stringify({
              fullName: 'maria rodriguez',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Technical translator with engineering background. Specializes in automotive, aerospace, and manufacturing documentation.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 5,
            uuid: '550e8400-e29b-41d4-a716-446655440005',
            userId: null,
            name: 'Yuki Tanaka',
            countryId: 5, // Japan
            email: 'yuki@example.com',
            position: 'Business Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+81123456789',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment within 21 days of invoice. SEPA transfers preferred. Late payment fees apply after 30 days.',
            bankDetails: JSON.stringify({
              fullName: 'yuki Tanaka',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Business translator specializing in Japanese-English corporate communications, financial reports, and international business negotiations.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 6,
            uuid: '550e8400-e29b-41d4-a716-446655440006',
            userId: null,
            name: 'Pierre Dubois',
            countryId: 6, // France
            email: 'pierre@example.com',
            position: 'Literary Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+33123456789',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment within 21 days of invoice. SEPA transfers preferred. Late payment fees apply after 30 days.',
            bankDetails: JSON.stringify({
              fullName: 'Pierre Dubois',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Literary translator with expertise in contemporary and classic literature. Published translator for major French publishing houses.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 7,
            uuid: '550e8400-e29b-41d4-a716-446655440007',
            userId: null,
            name: 'TechLingo Solutions',
            countryId: 5, // Germany
            position: 'Technical Translation Company',
            status: 'active',
            type: 'Company',
            contactNumber: '+49123456789',
            email: 'info@techlingo.com',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment within 21 days of invoice. SEPA transfers preferred. Late payment fees apply after 30 days.',
            bankDetails: JSON.stringify({
              fullName: 'TechLingo Solutions',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            note: 'German technical translation company specializing in automotive, engineering, and software documentation. ISO 17100 certified.',
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
          {
            id: 8,
            uuid: '550e8400-e29b-41d4-a716-446655440008',
            userId: null,
            name: 'Anna Kowalski',
            countryId: 6, // Poland
            position: 'Financial Translator',
            status: 'active',
            type: 'Freelancer',
            contactNumber: '+48123456789',
            email: 'anna@example.com',
            languages: ['Arabic', 'English', 'French'],
            paymentTerms:
              'Payment within 21 days of invoice. SEPA transfers preferred. Late payment fees apply after 30 days.',
            bankDetails: JSON.stringify({
              fullName: 'Anna Kowalski',
              bankName: 'National Bank of Egypt',
              accountNumber: '1234567890123',
              paymentMethod: 'Bank Transfer',
            }),
            note: 'Financial translator with banking background. Specializes in financial statements, audit reports, and regulatory compliance documents.',
            agreedToTermsAndNDA: true,
            isoCompliance: true,
            createdAt: now,
            updatedAt: now,
            createdById: 1,
            updatedById: 1,
          },
        ];

        await queryInterface.bulkInsert('vendors', vendors, { transaction });
      }

      await transaction.commit();
      console.log('✅ Core vendor data seeded successfully');
      console.log('📊 Seeded 8 vendors with diverse profiles');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error seeding vendor data:', error);
      throw error;
    }
  },

  down: async (queryInterface) => {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.bulkDelete('vendors', null, { transaction });

      await transaction.commit();
      console.log('✅ Vendor data removed successfully');
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Error removing vendor data:', error);
      throw error;
    }
  },
};
