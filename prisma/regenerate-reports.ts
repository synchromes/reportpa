import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Location-specific technical specifications
interface LocationSpec {
  code: string;
  powerNominal: number;
  brand: string;
}

const locationSpecs: { [key: string]: LocationSpec } = {
  'KTP001': { code: 'KTP001', powerNominal: 650, brand: 'ROHDE & SCHWARZ' },      // Ketapang
  'SKW001': { code: 'SKW001', powerNominal: 500, brand: 'TRANSCAST' },            // Singkawang
  'SMBS1': { code: 'SMBS1', powerNominal: 5000, brand: 'PLISCH' },                 // Sambas
  'SGU002': { code: 'SGU002', powerNominal: 2500, brand: 'PLISCH' },               // Balai Karangan
  'SGU001': { code: 'SGU001', powerNominal: 750, brand: 'ROHDE & SCHWARZ' },      // Sanggau Kapuas
  'BKY001': { code: 'BKY001', powerNominal: 2500, brand: 'PLISCH' },               // Bengkayang
  'BKY002': { code: 'BKY002', powerNominal: 2000, brand: 'NEC' },                  // Sanggau Ledo
  'SNT001': { code: 'SNT001', powerNominal: 3600, brand: 'PLISCH' },               // Sintang
  'PNK': { code: 'PNK', powerNominal: 5000, brand: 'ROHDE & SCHWARZ' },           // Pontianak
};

// Exiter options
const exiters = ['Exiter A', 'Exiter B', 'Main Exiter'];

// Helper function to generate random value within range
function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Helper function to get random item from array
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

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
  console.log('🚀 Starting report regeneration...\n');

  const startDate = new Date('2025-10-20');
  const endDate = new Date('2025-11-10');
  const dates = generateDateRange(startDate, endDate);

  // 1. Delete existing reports in this date range
  console.log('🗑️  Deleting existing reports from 20 Oct 2025 - 10 Nov 2025...');
  const deleteResult = await prisma.report.deleteMany({
    where: {
      reportDate: {
        gte: startDate,
        lte: endDate
      }
    }
  });
  console.log(`✅ Deleted ${deleteResult.count} old reports\n`);

  // 2. Get all locations with their employees
  console.log('📍 Fetching locations and employees...');
  const locations = await prisma.location.findMany({
    where: {
      code: {
        in: Object.keys(locationSpecs)
      }
    },
    include: {
      users: {
        where: {
          role: 'petugas',
          status: 'active'
        }
      }
    }
  });

  console.log(`Found ${locations.length} locations with configured specs\n`);

  // 3. Generate reports - 1 operator per day per location
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  console.log('📝 Generating new reports (1 operator per day per location)...\n');

  for (const location of locations) {
    if (location.users.length === 0) {
      console.log(`⚠️  ${location.name}: No employees, skipping`);
      continue;
    }

    const spec = locationSpecs[location.code];
    if (!spec) {
      console.log(`⚠️  ${location.name}: No specs configured, skipping`);
      continue;
    }

    console.log(`Processing ${location.name} (${location.users.length} operators available)`);
    let reportCount = 0;

    for (const date of dates) {
      try {
        // Select 1 random operator for this day
        const selectedOperator = randomItem(location.users);

        // Generate realistic data with slight variations
        const powerNominal = spec.powerNominal;
        const powerReal = powerNominal * randomInRange(0.92, 0.98); // 92-98% efficiency
        const temperature = randomInRange(35, 55); // 35°C - 55°C
        const reportTime = generateReportTime();

        // Create report
        await prisma.report.create({
          data: {
            userId: selectedOperator.id,
            locationId: location.id,
            reportDate: date,
            reportTime: new Date(`2000-01-01T${reportTime}`),
            transmisiBrand: spec.brand,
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
        reportCount++;
      } catch (error) {
        failCount++;
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(`❌ ${location.name} - ${date.toLocaleDateString('id-ID')}: ${errorMsg}`);
      }
    }

    console.log(`  ✅ Created ${reportCount} reports (1 per day)`);
  }

  // 4. Summary
  console.log('\n' + '='.repeat(70));
  console.log('📊 REPORT REGENERATION SUMMARY');
  console.log('='.repeat(70));
  console.log(`Date Range:               ${startDate.toLocaleDateString('id-ID')} - ${endDate.toLocaleDateString('id-ID')}`);
  console.log(`Total Days:               ${dates.length}`);
  console.log(`Locations Processed:      ${locations.length}`);
  console.log(`Reports per Location:     ${dates.length} (1 operator per day)`);
  console.log(`Expected Total Reports:   ${locations.length * dates.length}`);
  console.log(`✅ Successfully Created:   ${successCount}`);
  console.log(`❌ Failed:                 ${failCount}`);
  console.log('='.repeat(70));

  if (errors.length > 0) {
    console.log('\n⚠️  ERRORS:');
    errors.forEach(err => console.log(err));
  }

  console.log('\n✅ Report regeneration completed!\n');
  console.log('📋 Key Changes:');
  console.log('   - Each location now has 1 report per day (not all operators)');
  console.log('   - Power nominal matches location specifications');
  console.log('   - Brand matches location equipment');
  console.log('   - Random operator selected daily per location\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during report regeneration:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
