/**
 * Email Nurture API Routes
 *
 * Handles subscription and unsubscription to email nurture sequences
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { subscribeToNurture, unsubscribeFromNurture, type LeadMagnetType } from "../services/emailNurtureService";
import { logger } from "../lib/logger";

const router = Router();

/**
 * POST /api/nurture/subscribe
 *
 * Subscribe a contact to an email nurture sequence
 * (Public endpoint - no auth required)
 */
router.post("/subscribe", async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      email: z.string().email(),
      firstName: z.string().optional(),
      company: z.string().optional(),
      leadMagnet: z.enum(["gdpr-checklist", "crypto-shredding", "mica-tool", "soc2-prep"]),
    });

    const { email, firstName, company, leadMagnet } = schema.parse(req.body);

    await subscribeToNurture({
      email,
      firstName,
      company,
      leadMagnet: leadMagnet as LeadMagnetType,
    });

    res.json({
      success: true,
      message: "Successfully subscribed to nurture sequence",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid request",
        details: error.errors,
      });
    }

    logger.error("[EmailNurture] Subscription failed", { error });
    res.status(500).json({
      error: "Failed to subscribe to nurture sequence",
    });
  }
});

/**
 * POST /api/nurture/unsubscribe
 *
 * Unsubscribe from email nurture sequences
 * (Public endpoint - no auth required)
 */
router.post("/unsubscribe", async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      email: z.string().email(),
      leadMagnet: z.enum(["gdpr-checklist", "crypto-shredding", "mica-tool", "soc2-prep"]).optional(),
    });

    const { email, leadMagnet } = schema.parse(req.body);

    await unsubscribeFromNurture(email, leadMagnet as LeadMagnetType | undefined);

    res.json({
      success: true,
      message: "Successfully unsubscribed from nurture sequences",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: "Invalid request",
        details: error.errors,
      });
    }

    logger.error("[EmailNurture] Unsubscribe failed", { error });
    res.status(500).json({
      error: "Failed to unsubscribe",
    });
  }
});

/**
 * GET /api/nurture/unsubscribe
 *
 * Unsubscribe page (for email links)
 */
router.get("/unsubscribe", (req: Request, res: Response) => {
  const email = req.query.email as string;
  const leadMagnet = req.query.leadMagnet as string;

  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Unsubscribe - Halogate</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
          background: #f5f5f5;
        }
        .container {
          background: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        h1 { color: #1a237e; margin-top: 0; }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          background: #dc2626;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          font-size: 16px;
        }
        .btn:hover { background: #b91c1c; }
        .message { margin: 20px 0; color: #666; }
        .success { color: #16a34a; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Unsubscribe from Emails</h1>
        ${email ? `
          <p class="message">Email: <strong>${email}</strong></p>
          <p class="message">We're sorry to see you go! Click the button below to unsubscribe from all future emails.</p>
          <button class="btn" onclick="unsubscribe()">Unsubscribe</button>
          <p id="result" class="message"></p>
        ` : `
          <p class="message">Invalid unsubscribe link. Please use the link from your email.</p>
        `}
      </div>

      <script>
        async function unsubscribe() {
          try {
            const response = await fetch('/api/nurture/unsubscribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: '${email}',
                ${leadMagnet ? `leadMagnet: '${leadMagnet}',` : ''}
              })
            });

            const data = await response.json();

            if (data.success) {
              document.getElementById('result').innerHTML = '<span class="success">✓ Successfully unsubscribed. You will not receive any more emails.</span>';
              document.querySelector('.btn').disabled = true;
              document.querySelector('.btn').style.opacity = '0.5';
            } else {
              document.getElementById('result').innerHTML = '<span style="color: #dc2626;">Failed to unsubscribe. Please try again.</span>';
            }
          } catch (error) {
            document.getElementById('result').innerHTML = '<span style="color: #dc2626;">An error occurred. Please try again.</span>';
          }
        }
      </script>
    </body>
    </html>
  `);
});

export default router;
