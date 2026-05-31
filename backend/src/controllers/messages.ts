import type { Request, Response } from 'express';
import { getMessages, sendMessage } from '../services/messages';

export async function listMessages(req: Request, res: Response): Promise<void> {
  try {
    res.json(
      await getMessages(
        req.params.id,
        res.locals.userId as string,
        req.query.since as string | undefined
      )
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function createMessage(req: Request, res: Response): Promise<void> {
  try {
    res.status(201).json(
      await sendMessage(req.params.id, res.locals.userId as string, req.body)
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
