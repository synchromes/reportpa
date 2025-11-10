import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to generate random value within range
function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Helper function to get random item from array
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

// Transmisi brands
const transmisiBrands = [
  'ROHDE & SCHWARZ',
  'HARRIS',
  'NEC',
  'HITACHI',
  'TOSHIBA',
  'PLISCH',
];

// Exiter options
const exiters = [
  'Exiter A',
  'Exiter B',
  'Exiter C',
  'Main Exiter',
  'Backup Exiter',
];

// Generate report time between 12:00 - 15:00
function generateReportTime(): string {
  const hour = Math.floor(randomInRange(12, 15));
  const minute = Math.floor(randomInRange(0, 59));
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
}

// Generate dates from start to end
function generateDateRange(startDate: Date, endDate: Date): Date[] {
  const dates: Date[] = [];
  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
}

async function main() {
  console.log('🚀 Starting report generation...\n');

  // 1. Get all petugas (employees)
  console.log('👥 Fetching all employees...');
  const employees = await prisma.user.findMany({
    where: {
      role: 'petugas',
      status: 'active',
      locationId: {
        not: null
      }
    },
    select: {
      id: true,
      fullName: true,
      locationId: true,
      location: {
        select: {
          name: true
        }
      }
    }
  });

  console.log(`Found ${employees.length} active employees\n`);

  if (employees.length === 0) {
    console.log('❌ No employees found. Exiting...');
    return;
  }

  // 2. Generate date range: 20 Oktober 2025 - 10 November 2025
  const startDate = new Date('2025-10-20');
  const endDate = new Date('2025-11-10');
  const dates = generateDateRange(startDate, endDate);

  console.log(`📅 Generating reports for ${dates.length} days (${startDate.toLocaleDateString('id-ID')} - ${endDate.toLocaleDateString('id-ID')})\n`);

  // 3. Generate reports
  let successCount = 0;
  let skipCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  console.log('📝 Generating reports...\n');

  for (const employee of employees) {
    console.log(`Processing: ${employee.fullName} (${employee.location?.name})`);

    for (const date of dates) {
      try {
        // Check if report already exists
        const existingReport = await prisma.report.findFirst({
          where: {
            userId: employee.id,
            reportDate: date
          }
        });

        if (existingReport) {
          skipCount++;
          continue;
        }

        // Generate realistic data with slight variations
        const powerNominal = randomInRange(5000, 10000); // 5kW - 10kW
        const powerReal = powerNominal * randomInRange(0.92, 0.98); // 92-98% efficiency
        const temperature = randomInRange(35, 55); // 35°C - 55°C
        const reportTime = generateReportTime();

        // Create report
        await prisma.report.create({
          data: {
            userId: employee.id,
            locationId: employee.locationId!,
            reportDate: date,
            reportTime: new Date(`2000-01-01T${reportTime}`),
            transmisiBrand: randomItem(transmisiBrands),
            statusMux: 'Normal',
            statusPa: 'Normal',
            exiter: randomItem(exiters),
            powerNominal: powerNominal.toFixed(2),
            powerReal: powerReal.toFixed(2),
            temperaturePa: temperature.toFixed(2),
            serviceDisrupted: 'Tidak',
            disruptionTime: null,
            disruptionDuration: null,
            disruptionDescription: null,
            mitraMux: null,
            photo: null,
            photos: null,
            isLate: false,
            notes: 'Transmisi beroperasi normal, tidak ada gangguan.',
          }
        });

        successCount++;
      } catch (error) {
        failCount++;
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`❌ ${employee.fullName} - ${date.toLocaleDateString('id-ID')}: ${errorMsg}`);
      }
    }

    console.log(`  ✅ Created ${dates.length} reports`);
  }

  // 4. Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 REPORT GENERATION SUMMARY');
  console.log('='.repeat(70));
  console.log(`Total Employees:          ${employees.length}`);
  console.log(`Total Days:               ${dates.length}`);
  console.log(`Expected Reports:         ${employees.length * dates.length}`);
  console.log(`✅ Successfully Created:   ${successCount}`);
  console.log(`⚠️  Skipped (exists):      ${skipCount}`);
  console.log(`❌ Failed:                 ${failCount}`);
  console.log('='.repeat(70));

  if (errors.length > 0) {
    console.log('\n⚠️  ERRORS:');
    errors.forEach(err => console.log(err));
  }

  console.log('\n✅ Report generation completed!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during report generation:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
