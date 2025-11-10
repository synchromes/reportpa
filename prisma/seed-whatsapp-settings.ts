import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Starting WhatsApp settings initialization...\n');

  const whatsappSettings = [
    {
      settingKey: 'whatsapp_auto_export',
      settingValue: 'false',
      description: 'Enable automatic daily export to WhatsApp'
    },
    {
      settingKey: 'whatsapp_export_time',
      settingValue: '16:00',
      description: 'Time to automatically export reports (HH:mm format, 24-hour)'
    },
    {
      settingKey: 'whatsapp_phone_number',
      settingValue: '',
      description: 'WhatsApp phone number to send reports (format: 628xxxxx)'
    },
    {
      settingKey: 'whatsapp_api_url',
      settingValue: '',
      description: 'WhatsApp API URL (e.g., Fonnte, WA Business API, etc.)'
    },
    {
      settingKey: 'whatsapp_api_token',
      settingValue: '',
      description: 'WhatsApp API authentication token'
    }
  ];

  let createdCount = 0;
  let existingCount = 0;

  for (const setting of whatsappSettings) {
    const existing = await prisma.setting.findUnique({
      where: { settingKey: setting.settingKey }
    });

    if (existing) {
      console.log(`⚠️  ${setting.settingKey} already exists, skipping...`);
      existingCount++;
    } else {
      await prisma.setting.create({
        data: setting
      });
      console.log(`✅ Created setting: ${setting.settingKey}`);
      createdCount++;
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('📊 WHATSAPP SETTINGS INITIALIZATION SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Settings:     ${whatsappSettings.length}`);
  console.log(`✅ Created:         ${createdCount}`);
  console.log(`⚠️  Already Exists:  ${existingCount}`);
  console.log('='.repeat(70));

  console.log('\n✅ WhatsApp settings initialized successfully!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during initialization:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
