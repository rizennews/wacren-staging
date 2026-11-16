import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';
config();

const prisma = new PrismaClient();
async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@wacren.net').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('Set ADMIN_PASSWORD');
  await prisma.user.upsert({
    where: { email }, update: {},
    create: { email, name: 'Administrator', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 12) },
  });
  for (const [slug, en, fr, pt] of [
    ['annual-reports', 'Annual Reports', 'Rapports annuels', 'Relatórios anuais'],
    ['brand-guide', 'Brand Guide', 'Charte graphique', 'Guia de marca'],
    ['community-documents', 'Community Documents', 'Documents communautaires', 'Documentos da comunidade'],
    ['procurement', 'Procurement', 'Marchés publics', 'Aquisições'],
    ['publications', 'Publications', 'Publications', 'Publicações'],
    ['speeches', 'Speeches', 'Discours', 'Discursos'],
  ]) await prisma.resourceCategory.upsert({ where: { slug }, update: {}, create: { slug, names: { en, fr, pt } } });
  console.log('Seeded admin', email, 'and resource categories');
}
main().finally(() => prisma.$disconnect());
