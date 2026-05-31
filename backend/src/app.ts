import YAML from 'yamljs';
import analyticsRoutes from './modules/analytics/analytics.routes';
import authRoutes from './modules/auth/auth.routes';
import cors from 'cors';
import { errorHandler } from './middleware/error.middleware';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import taskRoutes from './modules/task/task.routes';
import userRoutes from './modules/user/user.routes';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

// Swagger
const swaggerDoc = YAML.load(path.join(__dirname, 'docs', 'swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.get('/health', (_, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);

export default app;
