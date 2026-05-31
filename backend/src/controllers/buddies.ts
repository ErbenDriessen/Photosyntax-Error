import type { Request, Response } from 'express';
import { createBuddyRequest, listBuddies, updateBuddyStatus } from '../services/buddies';

export async function createBuddy(req: Request, res: Response): Promise<void> {
  try {
    res.status(201).json(
      await createBuddyRequest(res.locals.userId as string, req.body.receiverId as string)
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function getBuddies(req: Request, res: Response): Promise<void> {
  try {
    res.json(await listBuddies(res.locals.userId as string));
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function patchBuddy(req: Request, res: Response): Promise<void> {
  try {
    res.json(
      await updateBuddyStatus(
        req.params.id,
        res.locals.userId as string,
        req.body.status as 'accepted' | 'blocked'
      )
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
