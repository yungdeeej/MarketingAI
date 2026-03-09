import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { supabaseAdmin } from '../services/supabase.js';

export const authRouter = Router();

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

authRouter.post('/signup', validate(authSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      return res.status(400).json({ error: error.message, code: 'SIGNUP_ERROR' });
    }
    res.status(201).json({ user: data.user });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Signup failed', code: 'INTERNAL_ERROR' });
  }
});

authRouter.post('/login', validate(authSchema), async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });

    if (error) {
      return res.status(401).json({ error: error.message, code: 'LOGIN_ERROR' });
    }
    res.json({ session: data.session, user: data.user });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed', code: 'INTERNAL_ERROR' });
  }
});

authRouter.post('/logout', async (req, res) => {
  res.json({ success: true });
});
