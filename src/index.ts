import express, { Express } from 'express';
import { Container } from './di/container';
import { createUserRoutes } from './presentation/routes/userRoutes';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Dependency injection
const container = Container.getInstance();

// Routes
app.use('/api', createUserRoutes(container.userController));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/users`);
});

export default app;
