import type { Request, Response, NextFunction } from "express";

export function cspNonceInjector() {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;

    res.send = function (body: any) {
      if (typeof body === "string" && body.includes("<!DOCTYPE html>") && res.locals.cspNonce) {
        const nonce = res.locals.cspNonce;
        body = body
          .replace(/<script\b(?![^>]*\bnonce[=\s])/g, `<script nonce="${nonce}"`)
          .replace(/<style\b(?![^>]*\bnonce[=\s])/g, `<style nonce="${nonce}"`);
      }
      return originalSend.call(this, body);
    };

    next();
  };
}
