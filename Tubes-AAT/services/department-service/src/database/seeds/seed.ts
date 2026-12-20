import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { categories, departments } from '../schema';

const DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://REDACTED@localhost:5434/dept_db';

async function seed() {
  console.log('Starting department database seeding...');

  const pool = new Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool);

  try {
    console.log('Creating departments...');

    // Create main departments
    const deptIds: Record<string, string> = {};

    const deptData = [
      {
        code: 'DPPKB',
        name: 'Dinas Pengendalian Penduduk dan Keluarga Berencana',
        description:
          'Menangani program keluarga berencana dan pengendalian penduduk',
        email: 'dppkb@bandung.go.id',
        phone: '+62221234001',
      },
      {
        code: 'DINKES',
        name: 'Dinas Kesehatan',
        description: 'Menangani layanan kesehatan masyarakat',
        email: 'dinkes@bandung.go.id',
        phone: '+62221234002',
      },
      {
        code: 'DISDIK',
        name: 'Dinas Pendidikan',
        description: 'Menangani pendidikan dan pengajaran',
        email: 'disdik@bandung.go.id',
        phone: '+62221234003',
      },
      {
        code: 'DPUPR',
        name: 'Dinas Pekerjaan Umum dan Penataan Ruang',
        description:
          'Menangani infrastruktur, jalan, jembatan, dan penataan ruang',
        email: 'dpupr@bandung.go.id',
        phone: '+62221234004',
      },
      {
        code: 'DISPERKIM',
        name: 'Dinas Perumahan dan Kawasan Pemukiman',
        description: 'Menangani perumahan dan permukiman',
        email: 'disperkim@bandung.go.id',
        phone: '+62221234005',
      },
      {
        code: 'DISHUB',
        name: 'Dinas Perhubungan',
        description: 'Menangani transportasi dan lalu lintas',
        email: 'dishub@bandung.go.id',
        phone: '+62221234006',
      },
      {
        code: 'DKLH',
        name: 'Dinas Lingkungan Hidup',
        description: 'Menangani kebersihan, lingkungan hidup, dan persampahan',
        email: 'dklh@bandung.go.id',
        phone: '+62221234007',
      },
      {
        code: 'SATPOL-PP',
        name: 'Satuan Polisi Pamong Praja',
        description: 'Menangani ketertiban umum dan penegakan Perda',
        email: 'satpolpp@bandung.go.id',
        phone: '+62221234008',
      },
      {
        code: 'DISKOPUKM',
        name: 'Dinas Koperasi dan UKM',
        description: 'Menangani pemberdayaan UMKM dan koperasi',
        email: 'diskopukm@bandung.go.id',
        phone: '+62221234009',
      },
      {
        code: 'DISKOMINFO',
        name: 'Dinas Komunikasi dan Informatika',
        description: 'Menangani teknologi informasi dan komunikasi',
        email: 'diskominfo@bandung.go.id',
        phone: '+62221234010',
      },
    ];

    for (const dept of deptData) {
      const [inserted] = await db
        .insert(departments)
        .values(dept)
        .onConflictDoNothing()
        .returning();

      if (inserted) {
        deptIds[dept.code] = inserted.id;
        console.log(`  ✓ Created: ${dept.name}`);
      }
    }

    console.log('Creating categories...');

    const categoryData = [
      // DPPKB Categories
      {
        name: 'Pelayanan KB',
        description: 'Laporan terkait pelayanan keluarga berencana',
        departmentId: deptIds['DPPKB'],
      },
      {
        name: 'Penyuluhan KB',
        description: 'Laporan terkait penyuluhan KB',
        departmentId: deptIds['DPPKB'],
      },

      // DINKES Categories
      {
        name: 'Puskesmas',
        description: 'Laporan terkait pelayanan puskesmas',
        departmentId: deptIds['DINKES'],
      },
      {
        name: 'Rumah Sakit',
        description: 'Laporan terkait rumah sakit',
        departmentId: deptIds['DINKES'],
      },
      {
        name: 'Posyandu',
        description: 'Laporan terkait posyandu',
        departmentId: deptIds['DINKES'],
      },
      {
        name: 'Kesehatan Lingkungan',
        description: 'Laporan sanitasi dan kesehatan lingkungan',
        departmentId: deptIds['DINKES'],
      },

      // DISDIK Categories
      {
        name: 'Sekolah Dasar',
        description: 'Laporan terkait SD/MI',
        departmentId: deptIds['DISDIK'],
      },
      {
        name: 'Sekolah Menengah',
        description: 'Laporan terkait SMP/SMA/SMK',
        departmentId: deptIds['DISDIK'],
      },
      {
        name: 'Fasilitas Pendidikan',
        description: 'Laporan kerusakan fasilitas pendidikan',
        departmentId: deptIds['DISDIK'],
      },

      // DPUPR Categories
      {
        name: 'Jalan Rusak',
        description: 'Laporan jalan berlubang atau rusak',
        departmentId: deptIds['DPUPR'],
      },
      {
        name: 'Jembatan',
        description: 'Laporan kerusakan jembatan',
        departmentId: deptIds['DPUPR'],
      },
      {
        name: 'Drainase',
        description: 'Laporan saluran air/drainase tersumbat',
        departmentId: deptIds['DPUPR'],
      },
      {
        name: 'Lampu Jalan',
        description: 'Laporan lampu jalan mati atau rusak',
        departmentId: deptIds['DPUPR'],
      },
      {
        name: 'Trotoar',
        description: 'Laporan kerusakan trotoar',
        departmentId: deptIds['DPUPR'],
      },

      // DISPERKIM Categories
      {
        name: 'Perumahan Kumuh',
        description: 'Laporan kawasan kumuh',
        departmentId: deptIds['DISPERKIM'],
      },
      {
        name: 'Bangunan Liar',
        description: 'Laporan bangunan tanpa izin',
        departmentId: deptIds['DISPERKIM'],
      },

      // DISHUB Categories
      {
        name: 'Kemacetan',
        description: 'Laporan kemacetan lalu lintas',
        departmentId: deptIds['DISHUB'],
      },
      {
        name: 'Parkir Liar',
        description: 'Laporan parkir liar',
        departmentId: deptIds['DISHUB'],
      },
      {
        name: 'Rambu Lalu Lintas',
        description: 'Laporan rambu/marka jalan rusak',
        departmentId: deptIds['DISHUB'],
      },
      {
        name: 'Halte',
        description: 'Laporan halte rusak atau kotor',
        departmentId: deptIds['DISHUB'],
      },

      // DKLH Categories
      {
        name: 'Sampah',
        description: 'Laporan penumpukan sampah',
        departmentId: deptIds['DKLH'],
      },
      {
        name: 'TPS Illegal',
        description: 'Laporan tempat pembuangan sampah illegal',
        departmentId: deptIds['DKLH'],
      },
      {
        name: 'Pencemaran Air',
        description: 'Laporan pencemaran sungai/saluran air',
        departmentId: deptIds['DKLH'],
      },
      {
        name: 'Pencemaran Udara',
        description: 'Laporan polusi udara',
        departmentId: deptIds['DKLH'],
      },
      {
        name: 'Taman Kota',
        description: 'Laporan taman kota rusak atau kotor',
        departmentId: deptIds['DKLH'],
      },

      // SATPOL-PP Categories
      {
        name: 'PKL Mengganggu',
        description: 'Laporan pedagang kaki lima mengganggu',
        departmentId: deptIds['SATPOL-PP'],
      },
      {
        name: 'Bangunan Melanggar',
        description: 'Laporan pelanggaran bangunan',
        departmentId: deptIds['SATPOL-PP'],
      },
      {
        name: 'Ketertiban Umum',
        description: 'Laporan gangguan ketertiban umum',
        departmentId: deptIds['SATPOL-PP'],
      },
      {
        name: 'Reklame Illegal',
        description: 'Laporan reklame/spanduk ilegal',
        departmentId: deptIds['SATPOL-PP'],
      },

      // DISKOPUKM Categories
      {
        name: 'Bantuan UMKM',
        description: 'Laporan terkait bantuan UMKM',
        departmentId: deptIds['DISKOPUKM'],
      },
      {
        name: 'Pasar Tradisional',
        description: 'Laporan kondisi pasar tradisional',
        departmentId: deptIds['DISKOPUKM'],
      },

      // DISKOMINFO Categories
      {
        name: 'Layanan Digital',
        description: 'Laporan gangguan layanan digital pemda',
        departmentId: deptIds['DISKOMINFO'],
      },
      {
        name: 'Infrastruktur IT',
        description: 'Laporan gangguan infrastruktur teknologi',
        departmentId: deptIds['DISKOMINFO'],
      },
    ];

    for (const cat of categoryData) {
      if (cat.departmentId) {
        await db.insert(categories).values(cat).onConflictDoNothing();
        console.log(`  ✓ Created category: ${cat.name}`);
      }
    }

    console.log('');
    console.log('Seeding completed successfully!');
    console.log(`Total departments: ${deptData.length}`);
    console.log(`Total categories: ${categoryData.length}`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
