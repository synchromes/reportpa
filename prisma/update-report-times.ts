import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to generate random value within range
function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Generate report time between 12:00 - 15:00
function generateReportTime(): string {
  const hour = Math.floor(randomInRange(12, 15)); // 12, 13, or 14
  const minute = Math.floor(randomInRange(0, 59));
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
}

async function main() {
  console.log('🚀 Starting report time update...\n');

  // Get all reports
  console.log('📊 Fetching all reports...');
  const reports = await prisma.report.findMany({
    select: {
      id: true,
      reportDate: true,
      reportTime: true,
      user: {
        select: {
          fullName: true
        }
      },
      location: {
        select: {
          name: true
        }
      }
    }
  });

  console.log(`Found ${reports.length} reports to update\n`);

  if (reports.length === 0) {
    console.log('❌ No reports found. Exiting...');
    return;
  }

  // Update each report
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  console.log('⏰ Updating report times to 12:00-15:00 range...\n');

  for (const report of reports) {
    try {
      const newTime = generateReportTime();

      await prisma.report.update({
        where: { id: report.id },
        data: {
          reportTime: new Date(`2000-01-01T${newTime}`)
        }
      });

      successCount++;

      // Show progress every 50 reports
      if (successCount % 50 === 0) {
        console.log(`✅ Updated ${successCount}/${reports.length} reports...`);
      }
    } catch (error) {
      failCount++;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`❌ Report ID ${report.id}: ${errorMsg}`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 UPDATE SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Reports:            ${reports.length}`);
  console.log(`✅ Successfully Updated:   ${successCount}`);
  console.log(`❌ Failed:                 ${failCount}`);
  console.log('='.repeat(70));
  console.log('\n⏰ New Time Range: 12:00 - 15:00');

  if (errors.length > 0) {
    console.log('\n⚠️  ERRORS:');
    errors.slice(0, 10).forEach(err => console.log(err));
    if (errors.length > 10) {
      console.log(`... and ${errors.length - 10} more errors`);
    }
  }

  console.log('\n✅ Report time update completed!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during update:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
