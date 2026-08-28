import { startServer } from './server';

const port = Number(process.env.PORT) || 3000;

startServer().then((app) => {
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}).catch((error) => {
  console.error('Failed to start server:', error);
  process.exitCode = 1;
});
