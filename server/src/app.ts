import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';

// Module routers
import { authRouter } from './modules/auth/auth.routes';
import { workspaceRouter } from './modules/workspace/workspace.routes';
import { resourceRouter } from './modules/resource/resource.routes';
import { noteRouter } from './modules/note/note.routes';
import { tagRouter } from './modules/tag/tag.routes';
import { playlistRouter } from './modules/playlist/playlist.routes';
import { activityRouter } from './modules/activity/activity.routes';
import { searchRouter } from './modules/search/search.routes';
import { extensionRouter } from './modules/extension/extension.routes';

const app = express();

// ── Security ────────────────────────────────────────────────
app.use(helmet());

// ── CORS ────────────────────────────────────────────────────
app.use(
  cors({
    origin: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
    credentials: true,
  })
);

// ── Request logging ─────────────────────────────────────────
// Logs: METHOD URL STATUS content-length - response-time ms
app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// ── Body parsing ────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health check ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// ── API routes ──────────────────────────────────────────────
const API = '/api/v1';

app.use(`${API}/auth`, authRouter);
app.use(`${API}/workspaces`, workspaceRouter);
app.use(`${API}/resources`, resourceRouter);
app.use(`${API}/notes`, noteRouter);
app.use(`${API}/tags`, tagRouter);
app.use(`${API}/playlists`, playlistRouter);
app.use(`${API}/activities`, activityRouter);
app.use(`${API}/search`, searchRouter);

// Browser extension endpoints (versioned separately from main API)
app.use('/ext/v1', extensionRouter);

// ── 404 fallback ────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Central error handler (must be last) ────────────────────
app.use(errorMiddleware);

export { app };
