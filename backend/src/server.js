import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { initDatabase } from './config/database.js';
import { seedDatabase } from './services/seedService.js';
import { authenticate, requireAdmin, optionalAuth } from './middleware/authMiddleware.js';

import * as authController from './controllers/authController.js';
import * as psController from './controllers/psController.js';
import * as chatController from './controllers/chatController.js';
import * as planController from './controllers/planController.js';
import * as adminController from './controllers/adminController.js';
import * as sandboxController from './controllers/sandboxController.js';
import * as collabController from './controllers/collabController.js';
import * as ttsController from './controllers/ttsController.js';
import * as imageController from './controllers/imageController.js';
import * as projectController from './controllers/projectController.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database & Seed
initDatabase();
seedDatabase();

// Middleware
app.use(cors());

// Security and Permissions headers middleware
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'unload=*, fullscreen=*, autoplay=*');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Service-Worker-Allowed', '/');
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- Authentication Routes (Invite-Only System) ---
app.post('/api/auth/invite-request', authController.requestInvite);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authenticate, authController.me);
app.put('/api/auth/settings', authenticate, authController.updateSettings);

// --- Problem Statements Routes ---
app.get('/api/problem-statements', authenticate, psController.getProblemStatements);
app.get('/api/problem-statements/stats', authenticate, psController.getStats);
app.get('/api/problem-statements/themes', authenticate, psController.getThemes);
app.get('/api/problem-statements/:id', authenticate, psController.getProblemStatementById);

// --- Chat Sessions & Streaming Routes ---
app.get('/api/chats', authenticate, chatController.getSessions);
app.post('/api/chats', authenticate, chatController.createSession);
app.get('/api/chats/:id', authenticate, chatController.getSession);
app.patch('/api/chats/:id', authenticate, chatController.updateSession);
app.delete('/api/chats/:id', authenticate, chatController.deleteSession);
app.post('/api/chats/:id/messages', authenticate, chatController.sendMessage);

// --- Bookmarks & Plans Routes ---
app.post('/api/plans/bookmarks/toggle', authenticate, planController.toggleBookmark);
app.get('/api/plans/bookmarks', authenticate, planController.getBookmarks);
app.post('/api/plans', authenticate, planController.savePlan);
app.get('/api/plans', authenticate, planController.getPlans);
app.delete('/api/plans/:id', authenticate, planController.deletePlan);

// --- Projects (dashboard workspaces) ---
app.get('/api/projects', authenticate, projectController.getProjects);
app.post('/api/projects', authenticate, projectController.createProject);
app.get('/api/projects/:id', authenticate, projectController.getProject);
app.patch('/api/projects/:id', authenticate, projectController.updateProject);
app.delete('/api/projects/:id', authenticate, projectController.deleteProject);
app.post('/api/projects/:id/proceed-to-prototype', authenticate, projectController.proceedToPrototype);
app.get('/api/projects/:id/members', authenticate, projectController.getProjectMembers);
app.patch('/api/projects/:id/members/:userId', authenticate, projectController.updateProjectMember);
app.delete('/api/projects/:id/members/:userId', authenticate, projectController.removeProjectMember);

// --- Multi-Format Sandbox & Prototype Studio Routes ---
app.post('/api/sandboxes/generate', authenticate, sandboxController.generateWithAI);
app.get('/api/sandboxes', authenticate, sandboxController.getSandboxes);
app.post('/api/sandboxes', authenticate, sandboxController.createSandbox);
app.get('/api/sandboxes/:id', authenticate, sandboxController.getSandbox);
app.patch('/api/sandboxes/:id', authenticate, sandboxController.updateSandbox);
app.put('/api/sandboxes/:id', authenticate, sandboxController.updateSandbox);
app.delete('/api/sandboxes/:id', authenticate, sandboxController.deleteSandbox);

// --- Live Collaboration & Share Invite Routes ---
app.post('/api/collaborate/share', authenticate, collabController.createShareLink);
app.get('/api/collaborate/access/:token', optionalAuth, collabController.getSharedResource);
app.post('/api/collaborate/access/:token/join', optionalAuth, collabController.joinSharedResource);
app.post('/api/collaborate/sync/:token', collabController.syncUpdate);
app.post('/api/collaborate/access/:token/chat', optionalAuth, collabController.sendSharedChat);
app.post('/api/collaborate/access/:token/sandbox/:sandboxId/generate', optionalAuth, collabController.generateSharedSandbox);
app.patch('/api/collaborate/access/:token/sandbox/:sandboxId', optionalAuth, collabController.updateSharedSandbox);
app.delete('/api/collaborate/access/:token/sandbox/:sandboxId', optionalAuth, collabController.deleteSharedSandbox);

// --- Admin Management Routes (Requires role: admin) ---
app.get('/api/admin/users', authenticate, requireAdmin, adminController.getUsers);
app.post('/api/admin/users', authenticate, requireAdmin, adminController.createUser);
app.patch('/api/admin/users/:id', authenticate, requireAdmin, adminController.updateUser);
app.delete('/api/admin/users/:id', authenticate, requireAdmin, adminController.deleteUser);

app.get('/api/admin/invites', authenticate, requireAdmin, adminController.getInvites);
app.post('/api/admin/invites/:id/approve', authenticate, requireAdmin, adminController.approveInvite);
app.delete('/api/admin/invites/:id', authenticate, requireAdmin, adminController.deleteInvite);

app.get('/api/admin/models', authenticate, requireAdmin, adminController.getModels);
app.post('/api/admin/models', authenticate, requireAdmin, adminController.createModel);

// Safe Model Toggle & Delete (both body payload and wildcard path supported)
app.patch('/api/admin/models/toggle', authenticate, requireAdmin, adminController.toggleModel);
app.post('/api/admin/models/toggle', authenticate, requireAdmin, adminController.toggleModel);
app.delete('/api/admin/models/delete', authenticate, requireAdmin, adminController.deleteModel);
app.post('/api/admin/models/delete', authenticate, requireAdmin, adminController.deleteModel);

app.patch('/api/admin/models/:id(*)/toggle', authenticate, requireAdmin, adminController.toggleModel);
app.delete('/api/admin/models/:id(*)', authenticate, requireAdmin, adminController.deleteModel);

app.get('/api/admin/settings', authenticate, requireAdmin, adminController.getSettings);
app.put('/api/admin/settings', authenticate, requireAdmin, adminController.updateSettings);
app.get('/api/admin/analytics', authenticate, requireAdmin, adminController.getAnalytics);

// --- Text-to-Speech (TTS) Voice Synthesis Routes ---
app.get('/api/tts/settings', authenticate, ttsController.getTtsSettings);
app.post('/api/admin/tts/settings', authenticate, requireAdmin, ttsController.updateTtsSettings);
app.post('/api/tts/generate', authenticate, ttsController.generateTtsAudio);

app.get('/api/image-gen/settings', authenticate, imageController.getImageSettings);
app.post('/api/admin/image-gen/settings', authenticate, requireAdmin, imageController.updateImageSettings);
app.get('/api/generated-images/:filename', imageController.serveGeneratedImage);

// --- Static Frontend Serving for Docker / Production ---
const frontendDist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'An unexpected internal error occurred.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Theta Server running on http://0.0.0.0:${PORT}`);
});
