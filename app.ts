import "dotenv/config";
import express from 'express';
import cors from 'cors';
import helmet from "helmet";
import morgan from "morgan";
import { testConnection, sequelize } from './src/config/database.js';
import { Category } from './src/models/index.js';
import routes from './src/routers/index.js';
import { errorMiddleware } from './src/middlewares/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
}));
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: 'connected'
  });
});

// Simple test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'API da Plataforma de Serviços',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      professionals: '/api/professionals',
      services: '/api/services',
      serviceRequests: '/api/service-requests',
      notifications: '/api/notifications'
    }
  });
});

// Error handling middleware
app.use(errorMiddleware);

// Função para seed de categorias iniciais
const seedInitialCategories = async (): Promise<void> => {
  try {
    const categories = [
      { name: 'Jardinagem', description: 'Serviços de jardinagem e paisagismo', icon: 'gardening' },
      { name: 'Construção Civil', description: 'Reformas e construção', icon: 'construction' },
      { name: 'Educação', description: 'Aulas particulares e ensino', icon: 'education' },
      { name: 'Limpeza', description: 'Serviços de limpeza residencial', icon: 'cleaning' },
      { name: 'Tecnologia', description: 'Suporte técnico e desenvolvimento', icon: 'technology' },
      { name: 'Saúde', description: 'Serviços de saúde e bem-estar', icon: 'health' },
      { name: 'Beleza', description: 'Cuidados pessoais e estética', icon: 'beauty' },
      { name: 'Transporte', description: 'Serviços de transporte e mudança', icon: 'transport' },
      { name: 'Consultoria', description: 'Consultorias especializadas', icon: 'consulting' },
      { name: 'Eventos', description: 'Organização de eventos', icon: 'events' }
    ];

    for (const categoryData of categories) {
      await Category.findOrCreate({
        where: { name: categoryData.name },
        defaults: categoryData
      });
    }
    
    console.log('✅ Categorias iniciais verificadas/inseridas');
  } catch (error) {
    console.error('⚠️  Erro ao inserir categorias:', error);
  }
};

// Inicialização do servidor
const startServer = async (): Promise<void> => {
  try {
    console.log('🚀 Iniciando aplicação...');
    console.log(`📝 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    
    // 1. Testar conexão com o banco
    await testConnection();
    
    // 2. Sincronizar todos os models (cria tabelas automaticamente)
    console.log('🔄 Sincronizando models com o banco de dados...');
    
    await sequelize.sync({ 
      force: false, // NUNCA use true em produção!
      alter: process.env.NODE_ENV === 'development' // Altera tabelas em desenvolvimento
    });
    
    console.log('✅ Todas as tabelas foram criadas/sincronizadas!');
    
    // 3. Inserir dados iniciais
    await seedInitialCategories();
    
    // 4. Iniciar servidor
    app.listen(PORT, () => {
      console.log(`\n🎉 Servidor rodando na porta ${PORT}`);
      console.log(`🌐 http://localhost:${PORT}`);
      console.log(`🔍 Health check: http://localhost:${PORT}/health`);
      console.log(`🚪 API Base: http://localhost:${PORT}/api`);
      
      console.log('\n📋 Endpoints disponíveis:');
      console.log('   POST   /api/auth/register      - Registrar usuário');
      console.log('   POST   /api/auth/login         - Login');
      console.log('   GET    /api/auth/profile       - Perfil do usuário');
      console.log('   PUT    /api/users/profile      - Atualizar perfil');
      console.log('   GET    /api/professionals/profile - Perfil profissional');
      console.log('   GET    /api/services/search    - Buscar serviços');
      console.log('   POST   /api/service-requests   - Criar solicitação');
      console.log('   GET    /api/notifications      - Notificações');
    });
    
  } catch (error: any) {
    console.error('❌ Falha ao iniciar servidor:', error.message);
    process.exit(1);
  }
};

// Iniciar o servidor
startServer();

export default app;