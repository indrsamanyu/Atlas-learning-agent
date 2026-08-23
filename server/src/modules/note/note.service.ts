import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';
import { activityService } from '../activity/activity.service';

/**
 * Resolve note ownership indirectly through the linked workspace or resource.
 * A note belongs to the user if either the workspace or the resource it is
 * attached to is owned by that user.
 */
const assertNoteOwnership = async (noteId: string, userId: string) => {
  const note = await prisma.note.findUnique({
    where: { id: noteId },
    include: {
      workspace: { select: { userId: true } },
      resource: { select: { userId: true } },
    },
  });

  if (!note) throw new AppError('Note not found', 404);

  const ownerUserId = note.workspace?.userId ?? note.resource?.userId;
  if (ownerUserId !== userId) throw new AppError('Forbidden', 403);

  return note;
};

export const noteService = {
  async createNote(
    userId: string,
    data: { workspaceId?: string; resourceId?: string; content: string }
  ) {
    // Verify the user owns the linked workspace (if provided)
    if (data.workspaceId) {
      const workspace = await prisma.workspace.findUnique({ where: { id: data.workspaceId } });
      if (!workspace) throw new AppError('Workspace not found', 404);
      if (workspace.userId !== userId) throw new AppError('Forbidden', 403);
    }

    // Verify the user owns the linked resource (if provided)
    if (data.resourceId) {
      const resource = await prisma.resource.findUnique({ where: { id: data.resourceId } });
      if (!resource) throw new AppError('Resource not found', 404);
      if (resource.userId !== userId) throw new AppError('Forbidden', 403);
    }

    const note = await prisma.note.create({ data });
    activityService.log(userId, 'NOTE_ADDED', {
      workspaceId: data.workspaceId,
      resourceId: data.resourceId,
    });
    return note;
  },

  async getNote(noteId: string, userId: string) {
    return assertNoteOwnership(noteId, userId);
  },

  async updateNote(noteId: string, userId: string, content: string) {
    await assertNoteOwnership(noteId, userId);
    return prisma.note.update({ where: { id: noteId }, data: { content } });
  },

  async deleteNote(noteId: string, userId: string) {
    await assertNoteOwnership(noteId, userId);
    await prisma.note.delete({ where: { id: noteId } });
  },
};
