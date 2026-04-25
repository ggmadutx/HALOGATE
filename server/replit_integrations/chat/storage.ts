import { db } from "../../db";
import { aiConversations, aiMessages } from "@shared/schema";
import { eq, desc, and, inArray, sql } from "drizzle-orm";

export interface IChatStorage {
  getConversation(id: number): Promise<typeof aiConversations.$inferSelect | undefined>;
  getAllConversations(status?: string): Promise<(typeof aiConversations.$inferSelect)[]>;
  createConversation(title: string): Promise<typeof aiConversations.$inferSelect>;
  deleteConversation(id: number): Promise<void>;
  archiveConversation(id: number): Promise<typeof aiConversations.$inferSelect | undefined>;
  restoreConversation(id: number): Promise<typeof aiConversations.$inferSelect | undefined>;
  bulkDeleteConversations(ids: number[]): Promise<void>;
  bulkArchiveConversations(ids: number[]): Promise<void>;
  clearAllConversations(): Promise<void>;
  updateConversationTitle(
    id: number,
    title: string,
  ): Promise<typeof aiConversations.$inferSelect | undefined>;
  getMessagesByConversation(conversationId: number): Promise<(typeof aiMessages.$inferSelect)[]>;
  createMessage(
    conversationId: number,
    role: string,
    content: string,
  ): Promise<typeof aiMessages.$inferSelect>;
}

export const chatStorage: IChatStorage = {
  async getConversation(id: number) {
    const [conversation] = await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.id, id));
    return conversation;
  },

  async getAllConversations(status?: string) {
    if (status) {
      return db
        .select()
        .from(aiConversations)
        .where(eq(aiConversations.status, status))
        .orderBy(desc(aiConversations.updatedAt));
    }
    return db.select().from(aiConversations).orderBy(desc(aiConversations.updatedAt));
  },

  async createConversation(title: string) {
    const [conversation] = await db
      .insert(aiConversations)
      .values({ title, status: "active" })
      .returning();
    return conversation;
  },

  async deleteConversation(id: number) {
    await db.delete(aiMessages).where(eq(aiMessages.conversationId, id));
    await db.delete(aiConversations).where(eq(aiConversations.id, id));
  },

  async archiveConversation(id: number) {
    const [updated] = await db
      .update(aiConversations)
      .set({ status: "archived", updatedAt: new Date() })
      .where(eq(aiConversations.id, id))
      .returning();
    return updated;
  },

  async restoreConversation(id: number) {
    const [updated] = await db
      .update(aiConversations)
      .set({ status: "active", updatedAt: new Date() })
      .where(eq(aiConversations.id, id))
      .returning();
    return updated;
  },

  async bulkDeleteConversations(ids: number[]) {
    if (ids.length === 0) return;
    await db.delete(aiMessages).where(inArray(aiMessages.conversationId, ids));
    await db.delete(aiConversations).where(inArray(aiConversations.id, ids));
  },

  async bulkArchiveConversations(ids: number[]) {
    if (ids.length === 0) return;
    await db
      .update(aiConversations)
      .set({ status: "archived", updatedAt: new Date() })
      .where(inArray(aiConversations.id, ids));
  },

  async clearAllConversations() {
    const allConvs = await db
      .select({ id: aiConversations.id })
      .from(aiConversations)
      .where(eq(aiConversations.status, "active"));
    const ids = allConvs.map((c) => c.id);
    if (ids.length === 0) return;
    await db.delete(aiMessages).where(inArray(aiMessages.conversationId, ids));
    await db.delete(aiConversations).where(inArray(aiConversations.id, ids));
  },

  async updateConversationTitle(id: number, title: string) {
    const [updated] = await db
      .update(aiConversations)
      .set({ title, updatedAt: new Date() })
      .where(eq(aiConversations.id, id))
      .returning();
    return updated;
  },

  async getMessagesByConversation(conversationId: number) {
    return db
      .select()
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversationId))
      .orderBy(aiMessages.createdAt);
  },

  async createMessage(conversationId: number, role: string, content: string) {
    const [message] = await db
      .insert(aiMessages)
      .values({ conversationId, role, content })
      .returning();
    await db
      .update(aiConversations)
      .set({ updatedAt: new Date() })
      .where(eq(aiConversations.id, conversationId));
    return message;
  },
};
