import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Data pegawai dari List_Pegawai.pdf
const employees = [
  { no: 1, nip: '199706082025041001', fullName: 'ANDI NUR IKBAL AINUL', birthPlace: 'Bantaeng', birthDate: '1997-06-08', location: 'Satuan Transmisi Pontianak' },
  { no: 2, nip: '200302072025041001', fullName: 'ILHAM SIDIK SAKSENA', birthPlace: 'Banyumas', birthDate: '2003-02-07', location: 'Satuan Transmisi Pontianak' },
  { no: 3, nip: '199703012025041002', fullName: 'HANEVI AZHAR', birthPlace: 'Jakarta', birthDate: '1997-03-01', location: 'Satuan Transmisi Pontianak' },
  { no: 4, nip: '200005262025041002', fullName: 'AHMAD WILDAN HABIBULLAH', birthPlace: 'Purworejo', birthDate: '2000-05-26', location: 'Satuan Transmisi Pontianak' },
  { no: 5, nip: '200311292025041001', fullName: 'IBNU SULTHAN NAZAR', birthPlace: 'Pontianak', birthDate: '2003-11-29', location: 'Satuan Transmisi Pontianak' },
  { no: 6, nip: '200210132025041001', fullName: 'SURYA DARMA HADI SAPUTRA', birthPlace: 'Kubu Raya', birthDate: '2002-10-13', location: 'Satuan Transmisi Pontianak' },
  { no: 7, nip: '200303242025041001', fullName: 'SANGAJI', birthPlace: 'Purbalingga', birthDate: '2003-03-24', location: 'Satuan Transmisi Pontianak' },
  { no: 8, nip: '200211242025042002', fullName: 'RIZKY RAMDHANI PRADISA', birthPlace: 'Pontianak', birthDate: '2002-11-24', location: 'Satuan Transmisi Pontianak' },
  { no: 9, nip: '199709122025041001', fullName: 'EDI KURNIADI', birthPlace: 'Sambas', birthDate: '1997-09-12', location: 'Satuan Transmisi Pontianak' },
  { no: 10, nip: '200112152025041001', fullName: 'MUCHAMAD RAMADHAN SURYA', birthPlace: 'Bogor', birthDate: '2001-12-15', location: 'Satuan Transmisi Pontianak' },
  { no: 11, nip: '199905312025042002', fullName: 'KHOERUN NISA FAJARI', birthPlace: 'Bandung', birthDate: '1999-05-31', location: 'Satuan Transmisi Sambas' },
  { no: 12, nip: '199906192025042002', fullName: 'GRACE NADA ARNELIA BR NAINGGOLAN', birthPlace: 'Medan', birthDate: '1999-06-19', location: 'Satuan Transmisi Sambas' },
  { no: 13, nip: '200303162025042001', fullName: 'WIDYA FATMASARI', birthPlace: 'Blitar', birthDate: '2003-03-16', location: 'Satuan Transmisi Singkawang' },
  { no: 14, nip: '200206072025042002', fullName: 'AMANDA CORNELLIA', birthPlace: 'Pontianak', birthDate: '2002-06-07', location: 'Satuan Transmisi Singkawang' },
  { no: 15, nip: '200510302025041001', fullName: 'M.FAIZ R.A PRAWRADIENNAGARA', birthPlace: 'Cilacap', birthDate: '2005-10-30', location: 'Satuan Transmisi Singkawang' },
  { no: 16, nip: '199508162025042004', fullName: 'CHANDRA CLOUDIA ZEIN', birthPlace: 'Kebumen', birthDate: '1995-08-16', location: 'Satuan Transmisi Singkawang' },
  { no: 17, nip: '199901092025041002', fullName: 'ARUM WISANTAYA', birthPlace: 'Kubu Raya', birthDate: '1999-01-09', location: 'Satuan Transmisi Bengkayang' },
  { no: 18, nip: '199211272025042003', fullName: 'IRINE DEARINI', birthPlace: 'Landak', birthDate: '1992-11-27', location: 'Satuan Transmisi Sanggau Kapuas' },
  { no: 19, nip: '200003232025042002', fullName: 'AR RIZKI CINDY INDAH KUSUMAWATI', birthPlace: 'Surakarta', birthDate: '2000-03-23', location: 'Satuan Transmisi Sanggau Kapuas' },
  { no: 20, nip: '200407112025042001', fullName: 'INDRIANI JULYANTI', birthPlace: 'Ketapang', birthDate: '2004-07-11', location: 'Satuan Transmisi Ketapang' },
  { no: 21, nip: '200303272025042001', fullName: 'LYDIA YUANITA JATI KUSUMANINGTYAS', birthPlace: 'Semarang', birthDate: '2003-03-27', location: 'Satuan Transmisi Ketapang' },
  { no: 22, nip: '200505282025041001', fullName: 'KHOLIL NOER VELAYATI', birthPlace: 'Pontianak', birthDate: '2005-05-28', location: 'Satuan Transmisi Balai Karangan' },
  { no: 23, nip: '200512232025041001', fullName: 'RIFQI ALFARABI', birthPlace: 'Sambas', birthDate: '2005-12-23', location: 'Satuan Transmisi Balai Karangan' },
  { no: 24, nip: '200403312025041001', fullName: 'FAHD ABDULLAH', birthPlace: 'Surabaya', birthDate: '2004-03-31', location: 'Satuan Transmisi Sanggau Ledo' },
  { no: 25, nip: '200602072025041001', fullName: 'JOSE ARMANDO PUTRATAMA', birthPlace: 'Pontianak', birthDate: '2006-02-07', location: 'Satuan Transmisi Air Besar' },
  { no: 26, nip: '199710122025041005', fullName: 'GILANG CAHYO PANYULUH', birthPlace: 'Malang', birthDate: '1997-10-12', location: 'Satuan Transmisi Nanga Badau' },
  { no: 27, nip: '200301222025041001', fullName: 'AKMAL MUHAMMAD RIDHO', birthPlace: 'Mempawah', birthDate: '2003-01-22', location: 'Satuan Transmisi Nanga Merakai' },
  { no: 28, nip: '200010082025041002', fullName: 'M. ZAKI ABDILLAH', birthPlace: 'Metro', birthDate: '2000-10-08', location: 'Satuan Transmisi Putussibau' },
  { no: 29, nip: '199701162025041001', fullName: 'GALANG PATRIA BANGSA', birthPlace: 'Pontianak', birthDate: '1997-01-16', location: 'Satuan Transmisi Semitau' },
  { no: 30, nip: '200510242025041001', fullName: 'KADAFI LABURA AKBAR', birthPlace: 'Ketapang', birthDate: '2005-10-24', location: 'Satuan Transmisi Nanga Tepuai' },
  { no: 31, nip: '200208082025041003', fullName: 'CHAERUL GUZTI MARYADI', birthPlace: 'Bandung', birthDate: '2002-08-08', location: 'Satuan Transmisi Sukadana' },
  { no: 32, nip: '200509182025041001', fullName: 'TRI WAHYU PUTRA', birthPlace: 'Tuban', birthDate: '2005-09-18', location: 'Satuan Transmisi Kendawangan' },
  { no: 33, nip: '200010022025041001', fullName: 'AGUNG ARI PUTRA', birthPlace: 'Sambas', birthDate: '2000-10-02', location: 'Satuan Transmisi Nanga Pinoh' },
  { no: 34, nip: '200206182025041002', fullName: 'HABIB', birthPlace: 'Sambas', birthDate: '2002-06-18', location: 'Satuan Transmisi Sanggau Ledo' },
  { no: 35, nip: '199906212025041001', fullName: 'TIMOTIUS WIJAYA SITORUS', birthPlace: 'Medan', birthDate: '1999-06-21', location: 'Satuan Transmisi Nanga Pinoh' },
  { no: 36, nip: '200109082025041001', fullName: 'M. RIZKY FARRAZ ZIDAN', birthPlace: 'Semarang', birthDate: '2001-09-08', location: 'Satuan Transmisi Semitau' },
  { no: 37, nip: '200412032025041001', fullName: 'DAMAR AMANAH PUTRA PRATAMA', birthPlace: 'Banyumas', birthDate: '2004-12-03', location: 'Satuan Transmisi Nanga Merakai' },
  { no: 38, nip: '199610212025041001', fullName: 'MENDY PRESTI MALLDINI', birthPlace: 'Pontianak', birthDate: '1996-10-21', location: 'Satuan Transmisi Sukadana' },
  { no: 39, nip: '200112282025041003', fullName: 'MUHAMMAD ALI DAFA', birthPlace: 'Bukittinggi', birthDate: '2001-12-28', location: 'Satuan Transmisi Puttusibau' },
  { no: 40, nip: '199805052025041006', fullName: 'RIZKY HIDAYAT', birthPlace: 'Bengkalis', birthDate: '1998-05-05', location: 'Satuan Transmisi Air Besar' },
  { no: 41, nip: '200002092025041003', fullName: 'MUHAMMAD RIZKI AMRULLAH', birthPlace: 'Malang', birthDate: '2000-02-09', location: 'Satuan Transmisi Nanga Tepuai' },
];

// Mapping lokasi dari nama panjang ke location code yang ada di database
const locationMapping: { [key: string]: string } = {
  'Satuan Transmisi Pontianak': 'PNK',
  'Satuan Transmisi Sambas': 'SMBS1',
  'Satuan Transmisi Singkawang': 'SKW001',
  'Satuan Transmisi Bengkayang': 'BKY001',
  'Satuan Transmisi Sanggau Kapuas': 'SGU001',
  'Satuan Transmisi Ketapang': 'KTP001',
  'Satuan Transmisi Balai Karangan': 'SGU002',
  'Satuan Transmisi Sanggau Ledo': 'BKY002',
  'Satuan Transmisi Air Besar': 'AB001',
  'Satuan Transmisi Nanga Badau': 'PTS003',
  'Satuan Transmisi Nanga Merakai': 'SNT002',
  'Satuan Transmisi Putussibau': 'PTS001',
  'Satuan Transmisi Semitau': 'PTS002',
  'Satuan Transmisi Nanga Tepuai': 'PTS004',
  'Satuan Transmisi Sukadana': 'KTP003',
  'Satuan Transmisi Kendawangan': 'KTP002',
  'Satuan Transmisi Nanga Pinoh': 'PNH001',
  'Satuan Transmisi Puttusibau': 'PTS001', // Typo in data, map to Putussibau
};

async function main() {
  console.log('🚀 Starting employee data import...\n');

  // 1. Get all locations from database
  console.log('📍 Fetching locations from database...');
  const locations = await prisma.location.findMany();
  console.log(`Found ${locations.length} locations in database\n`);

  // Create location code to ID mapping
  const locationCodeToId: { [key: string]: number } = {};
  locations.forEach(loc => {
    locationCodeToId[loc.code] = loc.id;
  });

  // 2. Default password for all employees
  const defaultPassword = 'TVRI2025'; // Password yang harus diganti setelah login pertama
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // 3. Import each employee
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  for (const emp of employees) {
    try {
      // Get location ID
      const locationCode = locationMapping[emp.location];
      const locationId = locationCode ? locationCodeToId[locationCode] : null;

      if (!locationId) {
        errors.push(`❌ Employee #${emp.no} (${emp.fullName}): Location "${emp.location}" not found in database`);
        failCount++;
        continue;
      }

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { nip: emp.nip }
      });

      if (existingUser) {
        console.log(`⚠️  Employee #${emp.no} (${emp.fullName}) already exists, skipping...`);
        continue;
      }

      // Create user
      await prisma.user.create({
        data: {
          nip: emp.nip,
          username: emp.nip, // Use NIP as username
          email: `${emp.nip}@tvri.co.id`, // Generate email from NIP
          password: hashedPassword,
          fullName: emp.fullName,
          role: 'petugas',
          locationId: locationId,
          status: 'active',
        }
      });

      successCount++;
      console.log(`✅ Employee #${emp.no} (${emp.fullName}) imported successfully`);

    } catch (error) {
      failCount++;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`❌ Employee #${emp.no} (${emp.fullName}): ${errorMsg}`);
    }
  }

  // 4. Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 IMPORT SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Employees: ${employees.length}`);
  console.log(`✅ Successfully Imported: ${successCount}`);
  console.log(`❌ Failed: ${failCount}`);
  console.log('='.repeat(60));

  if (errors.length > 0) {
    console.log('\n⚠️  ERRORS:');
    errors.forEach(err => console.log(err));
  }

  console.log('\n📝 NOTE: Default password for all employees: ' + defaultPassword);
  console.log('⚠️  Employees should change their password after first login\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during import:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
