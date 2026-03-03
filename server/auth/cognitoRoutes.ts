/**
 * COGNITO AUTHENTICATION ROUTES
 *
 * API endpoints for authentication using AWS Cognito.
 *
 * ENDPOINTS:
 * - POST /api/auth/login - Email/password login
 * - POST /api/auth/signup - Create new account
 * - POST /api/auth/confirm-signup - Verify email with code
 * - POST /api/auth/refresh - Refresh access token
 * - POST /api/auth/forgot-password - Initiate password reset
 * - POST /api/auth/confirm-forgot-password - Complete password reset
 * - POST /api/auth/logout - Sign out (invalidate tokens)
 * - GET /api/auth/user - Get current user info
 * - GET /api/auth/session - Check session status
 *
 * RELATED ROUTES:
 * - SSO Routes (server/auth/ssoRoutes.ts) - SAML/OAuth federation (Phase 2)
 * - User Management (server/routes/userManagement.ts) - User CRUD operations
 *
 * See also:
 * - AUTH_STRATEGY_RECOMMENDATION.md - Implementation strategy
 * - server/auth/cognitoAuthService.ts - Cognito service
 * - server/auth/cognitoMiddleware.ts - Authentication middleware
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getCognitoAuthService } from './cognitoAuthService';
import { isAuthenticated } from './cognitoMiddleware';
import { logger } from '../logger';
import { db } from '../db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { trackLoginAttempt, trackLogout, trackPasswordReset } from './authAnalytics';

const router = Router();
const cognitoAuth = getCognitoAuthService();

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain special character'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  orgProfileId: z.string().optional(),
});

const confirmSignupSchema = z.object({
  email: z.string().email(),
  code: z.string().min(6, 'Verification code must be at least 6 characters'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const confirmForgotPasswordSchema = z.object({
  email: z.string().email(),
  code: z.string().min(6),
  newPassword: z.string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain special character'),
});

/**
 * POST /api/auth/login
 * Login with email and password
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.error.errors,
      });
    }

    const { email, password } = validation.data;

    // Authenticate with Cognito
    const tokens = await cognitoAuth.login({ email, password });

    // Get user details
    const cognitoUser = await cognitoAuth.getUserFromToken(tokens.accessToken);

    // Update local user record
    await db.update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, cognitoUser.id));

    // Set token in httpOnly cookie (for browser clients)
    res.cookie('accessToken', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: tokens.expiresIn * 1000,
    });

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    logger.info('[CognitoRoutes] User logged in', { email, userId: cognitoUser.id });

    // Track successful login for analytics
    await trackLoginAttempt({
      email,
      orgProfileId: cognitoUser.orgProfileId,
      success: true,
      authMethod: 'password',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      userId: cognitoUser.id,
    });

    res.json({
      success: true,
      user: {
        id: cognitoUser.id,
        email: cognitoUser.email,
        firstName: cognitoUser.firstName,
        lastName: cognitoUser.lastName,
        orgProfileId: cognitoUser.orgProfileId,
        role: cognitoUser.role,
      },
      tokens: {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        idToken: tokens.idToken,
        expiresIn: tokens.expiresIn,
      },
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Login failed', { error: error.message });

    // Track failed login for security monitoring
    const { email } = req.body;
    if (email) {
      await trackLoginAttempt({
        email,
        success: false,
        authMethod: 'password',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        errorMessage: error.message,
      });
    }

    if (error.name === 'NotAuthorizedException') {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect',
      });
    }

    if (error.name === 'UserNotFoundException') {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect',
      });
    }

    res.status(500).json({
      error: 'Login failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/signup
 * Create new account
 */
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const validation = signupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.error.errors,
      });
    }

    const data = validation.data;

    // Create user in Cognito
    const result = await cognitoAuth.signup(data);

    logger.info('[CognitoRoutes] User signed up', { email: data.email, userId: result.userId });

    res.status(201).json({
      success: true,
      userId: result.userId,
      confirmationRequired: result.confirmationRequired,
      message: result.confirmationRequired
        ? 'Please check your email for verification code'
        : 'Account created successfully',
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Signup failed', { error: error.message });

    if (error.name === 'UsernameExistsException') {
      return res.status(409).json({
        error: 'Email already exists',
        message: 'An account with this email already exists',
      });
    }

    if (error.name === 'InvalidPasswordException') {
      return res.status(400).json({
        error: 'Invalid password',
        message: error.message,
      });
    }

    res.status(500).json({
      error: 'Signup failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/confirm-signup
 * Verify email with confirmation code
 */
router.post('/confirm-signup', async (req: Request, res: Response) => {
  try {
    const validation = confirmSignupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.error.errors,
      });
    }

    const { email, code } = validation.data;

    await cognitoAuth.confirmSignup(email, code);

    logger.info('[CognitoRoutes] Signup confirmed', { email });

    res.json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Signup confirmation failed', { error: error.message });

    if (error.name === 'CodeMismatchException') {
      return res.status(400).json({
        error: 'Invalid code',
        message: 'Verification code is incorrect',
      });
    }

    if (error.name === 'ExpiredCodeException') {
      return res.status(400).json({
        error: 'Code expired',
        message: 'Verification code has expired. Please request a new one.',
      });
    }

    res.status(500).json({
      error: 'Confirmation failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const validation = refreshTokenSchema.safeParse(req.body);

    if (!validation.success) {
      // Try to get refresh token from cookie
      const refreshToken = req.cookies?.refreshToken;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Refresh token required',
        });
      }

      // Use token from cookie
      const tokens = await cognitoAuth.refreshToken(refreshToken);

      res.cookie('accessToken', tokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: tokens.expiresIn * 1000,
      });

      return res.json({
        success: true,
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      });
    }

    const { refreshToken } = validation.data;
    const tokens = await cognitoAuth.refreshToken(refreshToken);

    logger.info('[CognitoRoutes] Token refreshed');

    res.json({
      success: true,
      accessToken: tokens.accessToken,
      idToken: tokens.idToken,
      expiresIn: tokens.expiresIn,
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Token refresh failed', { error: error.message });

    if (error.name === 'NotAuthorizedException') {
      return res.status(401).json({
        error: 'Invalid refresh token',
        message: 'Refresh token is invalid or expired. Please log in again.',
      });
    }

    res.status(500).json({
      error: 'Token refresh failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/forgot-password
 * Initiate password reset
 */
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const validation = forgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.error.errors,
      });
    }

    const { email } = validation.data;

    await cognitoAuth.forgotPassword(email);

    logger.info('[CognitoRoutes] Password reset initiated', { email });

    // Track password reset request
    await trackPasswordReset({
      email,
      completed: false,
    });

    res.json({
      success: true,
      message: 'Password reset code sent to your email',
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Forgot password failed', { error: error.message });

    // Don't reveal if user exists
    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset code has been sent.',
    });
  }
});

/**
 * POST /api/auth/confirm-forgot-password
 * Complete password reset with code
 */
router.post('/confirm-forgot-password', async (req: Request, res: Response) => {
  try {
    const validation = confirmForgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validation.error.errors,
      });
    }

    const { email, code, newPassword } = validation.data;

    await cognitoAuth.confirmForgotPassword(email, code, newPassword);

    logger.info('[CognitoRoutes] Password reset confirmed', { email });

    // Track password reset completion
    await trackPasswordReset({
      email,
      completed: true,
    });

    res.json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.',
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Password reset confirmation failed', { error: error.message });

    if (error.name === 'CodeMismatchException') {
      return res.status(400).json({
        error: 'Invalid code',
        message: 'Reset code is incorrect',
      });
    }

    if (error.name === 'ExpiredCodeException') {
      return res.status(400).json({
        error: 'Code expired',
        message: 'Reset code has expired. Please request a new one.',
      });
    }

    res.status(500).json({
      error: 'Password reset failed',
      message: error.message,
    });
  }
});

/**
 * POST /api/auth/logout
 * Sign out and invalidate tokens
 */
router.post('/logout', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.accessToken;

    if (token) {
      await cognitoAuth.signOut(token);
    }

    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    logger.info('[CognitoRoutes] User logged out', { userId: req.user?.id });

    // Track logout for analytics
    if (req.user?.id) {
      await trackLogout({
        userId: req.user.id,
        orgProfileId: req.user.orgProfileId,
      });
    }

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Logout failed', { error: error.message });

    // Still clear cookies even if Cognito call fails
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  }
});

/**
 * GET /api/auth/user
 * Get current user information
 */
router.get('/user', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const cognitoUser = await cognitoAuth.getUserFromToken(token);

    // Get additional info from local database
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, cognitoUser.id))
      .limit(1);

    res.json({
      success: true,
      user: {
        id: cognitoUser.id,
        email: cognitoUser.email,
        emailVerified: cognitoUser.emailVerified,
        firstName: cognitoUser.firstName || dbUser?.firstName,
        lastName: cognitoUser.lastName || dbUser?.lastName,
        orgProfileId: cognitoUser.orgProfileId || dbUser?.orgProfileId,
        role: cognitoUser.role || dbUser?.role,
        status: dbUser?.status,
        lastLoginAt: dbUser?.lastLoginAt,
      },
    });
  } catch (error: any) {
    logger.error('[CognitoRoutes] Get user failed', { error: error.message });

    res.status(500).json({
      error: 'Failed to get user',
      message: error.message,
    });
  }
});

/**
 * GET /api/auth/session
 * Check if session is valid
 */
router.get('/session', isAuthenticated, async (req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: {
      id: req.user?.id,
      email: req.user?.email,
      orgProfileId: req.user?.orgProfileId,
      role: req.user?.role,
    },
  });
});

export default router;
