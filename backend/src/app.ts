import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { closePool } from './db';
import todoRoutes from './routes/todo';
import cookieParser from 'cookie-parser';
import authRoutes from './auth';
import { verifyToken } from './jwt';
import type { Request, Response } from 'express';
import path from 'path';

dotenv.config();

const port = Number(process.env.PORT) || 3000;

const frontUrl = process.env.FRONT_URL ?? 'http://localhost:5173';

const app = express();

app.use(cors({
  origin: frontUrl,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// ToDoのCRUD機能を担当するルート
app.use('/api/todos', verifyToken, todoRoutes);

app.use('/api/auth', authRoutes);

if(process.env.NODE_ENV === 'production'){
  const staticDir = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(staticDir));
  app.get('/{*splat}', (_, res) => res.sendFile(path.join(staticDir, 'index.html')));
}

// 定義したルート以外へのアクセスに対する処理
app.use((req: Request, res: Response) => {
  res.status(404).set('Content-Type', 'text/html; charset=utf-8');
  res.send('<h1>ページが見つかりませんでした</h1>');
});

['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(signal => {
  process.on(signal, async () => {
    console.log(`\n${signal}を受信。アプリケーションの終了処理中...`);
    await closePool();
    process.exit();
  });
});

app.listen(port, () => {
  console.log('Webサーバーが起動しました');
});