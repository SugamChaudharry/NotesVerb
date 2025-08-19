import express from 'express'
import cors from 'cors'
import { corsOptions, errorHandler } from '@shared/middlewares';
import helmet from 'helmet';
import cookieParser from 'cookie-parser'
import router from './routes';

import dotenv from "dotenv";

//load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001
// middlewares
app.use(cors(corsOptions(process.env)))
app.use(helmet())

app.use(express.json({ limit: '16kb' }))
app.use(express.urlencoded({ extended: true, limit: '16kb' }))
app.use(express.static("public"));
app.use(cookieParser());

app.use('/auth', router)

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Auth service is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log(`Health check: http://localhost:${PORT}/auth/healthCheck`);
});
