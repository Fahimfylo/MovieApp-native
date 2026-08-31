import express from 'express';
import { securityHeaders, corsMiddleware, apiRateLimit } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import movieRoutes from './routes/movies';
import userRoutes from './routes/users';
import watchlistRoutes from './routes/watchlist';
import historyRoutes from './routes/history';
import searchRoutes from './routes/search';
import genresRoutes from './routes/genres';
import notificationRoutes from './routes/notifications';
import partyRoutes from './routes/parties';
import adminRoutes from './routes/admin';

const app = express();

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(apiRateLimit);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/users', userRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/genres', genresRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/watch-parties', partyRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
