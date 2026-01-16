import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';

dotenv.config();

// Validação da DATABASE_URL
if (!process.env.DATABASE_URL) {
  throw new Error('❌ DATABASE_URL is not defined in environment variables');
}

console.log('🔗 Configurando conexão com o banco de dados...');

export const sequelize = new Sequelize(process.env.DATABASE_URL as string, {
  dialect: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  logging: process.env.NODE_ENV === 'development' 
    ? (msg: string) => console.log(`📝 ${msg}`) 
    : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

export const testConnection = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
  } catch (error: any) {
    console.error('❌ Unable to connect to the database:', error.message);
    console.error('🔍 Verifique:');
    console.error('   1. Se a DATABASE_URL está correta no .env');
    console.error('   2. Se o banco está ativo no Supabase');
    console.error('   3. Se as credenciais estão corretas');
    process.exit(1);
  }
};

export default sequelize;