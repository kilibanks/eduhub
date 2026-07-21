import { authenticate } from './config/db';

authenticate()
  .then(() => console.log('✅ Connected to PostgreSQL'))
  .catch(err => console.error('❌ Connection failed:', err));
