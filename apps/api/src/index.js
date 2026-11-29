import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import mysql from 'mysql2/promise';
import argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { registerSchema, loginSchema, updateUserSchema } from '@repo/validation';
import { getConnInfo } from '@hono/node-server/conninfo';
import { getRetryAfterSeconds, recordFailure, clearFailures } from './loginLimiter.js';

const app = new Hono();
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});
const SESSION_DAYS = 7

async function getSessionUser(c) {
    const sessionId = getCookie(c, 'session');

    if (!sessionId) return null;

    const [rows] = await pool.query(
        `SELECT u.id, u.email, u.name, u.profile_image AS profileImage, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = ? AND s.expires_at > NOW()`,
        [sessionId]
    );
    return rows[0] ?? null;
}

app.get('/health', (c) => c.json({ status: 'ok' }));

app.get('/health/db', async (c) => {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    return c.json(rows[0]);
});

app.post('/register', async (c) => {
    const parsed = registerSchema.safeParse(await c.req.json().catch(() => null));

    if (!parsed.success) {
        return c.json({ error: 'Failed to register, invalid input' }, 400);
    }

    const { email, name, password } = parsed.data;
    const passwordHash = await argon2.hash(password);

    try {
        const [result] = await pool.query(
            'INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)',
            [email, name, passwordHash]
        );

        return c.json({ id: result.insertId, email, name }, 201);

    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return c.json({ error: 'Account already exists' }, 409);
        }

        throw err;
    }
});

app.post('/login', async (c) => {
    const parsed = loginSchema.safeParse(await c.req.json().catch(() => null));

    if (!parsed.success) {
        return c.json({ error: 'Invalid credentials' }, 401);
    }

    const { email, password } = parsed.data;

    // Check the limit BEFORE the expensive password check
    const ip = getConnInfo(c).remote.address ?? 'unknown';
    const limitKey = `${ip}:${email}`;
    const retryAfter = getRetryAfterSeconds(limitKey);

    if (retryAfter > 0) {
        c.header('Retry-After', String(retryAfter));
        return c.json({ error: 'Too many login attempts, try again later' }, 429);
    }

    const [rows] = await pool.query(
        'SELECT id, email, name, profile_image, role, password_hash FROM users WHERE email = ?',
        [email]
    );

    const user = rows[0];
    const ok = user && (await argon2.verify(user.password_hash, password));

    if (!ok) {
        recordFailure(limitKey);
        return c.json({ error: 'Invalid credentials' }, 401);
    }

    clearFailures(limitKey);

    await pool.query('DELETE FROM sessions WHERE expires_at < NOW()');

    const sessionId = randomBytes(32).toString('hex');

    await pool.query(
        'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
        [sessionId, user.id, SESSION_DAYS]
    );

    setCookie(c, 'session', sessionId, {
        httpOnly: true,
        sameSite: 'Lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: SESSION_DAYS * 24 * 60 * 60,
    });

    return c.json({
        id: user.id,
        email: user.email,
        name: user.name,
        profileImage: user.profile_image,
        role: user.role,
    });
});

app.get('/me', async (c) => {
    const user = await getSessionUser(c);

    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    return c.json(user);
});

app.post('/logout', async (c) => {
    const sessionId = getCookie(c, 'session');

    if (sessionId) {
        await pool.query('DELETE FROM sessions WHERE id = ?', [sessionId]);
    }

    deleteCookie(c, 'session', { path: '/' });

    return c.json({ ok: true });
});

app.get('/admin/users', async (c) => {
    const user = await getSessionUser(c);

    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    if (user.role !== 'superadmin') return c.json({ error: 'No permission' }, 403);

    const [rows] = await pool.query('SELECT id, email, name, role FROM users');

    return c.json(rows);
});

app.get('/users/:id', async (c) => {
    const viewer = await getSessionUser(c);

    if (!viewer) return c.json({ error: 'Unauthorized' }, 401);

    const id = Number(c.req.param('id'));

    if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);

    const [rows] = await pool.query(
        `SELECT id, name, email, profile_image AS profileImage, role, created_at AS createdAt
         FROM users WHERE id = ?`,
        [id]
    );

    const user = rows[0];

    if (!user) return c.json({ error: 'User not found' }, 404);

    const canSeePrivate = viewer.id === user.id || viewer.role === 'superadmin';

    if (!canSeePrivate) {
        delete user.email;
        delete user.role;
    }

    return c.json(user);
});

app.patch('/users/:id', async (c) => {
    const viewer = await getSessionUser(c);

    if (!viewer) return c.json({ error: 'Unauthorized' }, 401);

    const id = Number(c.req.param('id'));

    if (!Number.isInteger(id)) return c.json({ error: 'Invalid id' }, 400);

    if (viewer.id !== id && viewer.role !== 'superadmin') {
        return c.json({ error: 'No permission' }, 403);
    }

    const parsed = updateUserSchema.safeParse(await c.req.json().catch(() => null));

    if (!parsed.success) {
        return c.json({ error: 'Invalid name' }, 400);
    }

    const [result] = await pool.query('UPDATE users SET name = ? WHERE id = ?', [
        parsed.data.name,
        id,
    ]);

    if (result.affectedRows === 0) {
        return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ id, name: parsed.data.name });
});

serve({ fetch: app.fetch, port: 3001 }, (info) => {
    console.log(`API running on http://localhost:${info.port}`);
});
