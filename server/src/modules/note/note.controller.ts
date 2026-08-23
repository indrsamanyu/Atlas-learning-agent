import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { noteService } from './note.service';
import { createNoteSchema, updateNoteSchema } from './note.validation';

export const createNote = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = createNoteSchema.parse(req.body);
  const note = await noteService.createNote(req.user.id, body);
  sendSuccess(res, note, 201);
});

export const getNote = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const note = await noteService.getNote(req.params.id, req.user.id);
  sendSuccess(res, note);
});

export const updateNote = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { content } = updateNoteSchema.parse(req.body);
  const note = await noteService.updateNote(req.params.id, req.user.id, content);
  sendSuccess(res, note);
});

export const deleteNote = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await noteService.deleteNote(req.params.id, req.user.id);
  sendSuccess(res, { deleted: true });
});
