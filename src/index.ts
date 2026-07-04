import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { errorHandlerMiddleware } from './middlewares/errorHandle.js';
import { notFoundMiddleware } from './middlewares/notFound.js';
import apiRouter from './routes/index.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', apiRouter);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

const port = process.env.PORT || 3000;

// Only start the server if this file is run directly (not imported during tests)
const isMain = process.argv.some(arg => arg.includes('index.ts') || arg.includes('index.js') || arg.includes('index.mjs'));
if (isMain) {
  app.listen(port, () => {
    console.log(`Server is running on port ${port} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

export default app;
