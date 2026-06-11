import { useState, useCallback } from "react";
import { authGet, authJson } from "@/utils/authClient";

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  thumbnailUrl?: string | null;
  messageId: string;
  createdAt: string;
}

interface UseAttachmentsReturn {
  attachments: Attachment[];
  loading: boolean;
  error: string | null;
  loadByMessage: (messageId: string) => Promise<void>;
  loadByChat: (chatId: string) => Promise<void>;
  getById: (id: string) => Promise<Attachment | null>;
  deleteAttachment: (id: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useAttachments(chatId?: string | null): UseAttachmentsReturn {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadByMessage = useCallback(async (messageId: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<Attachment[]>(`/api/attachments/message/${messageId}`);
      if (result.error) {
        setError(result.error);
        setAttachments([]);
      } else {
        setAttachments(result.data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attachments");
      setAttachments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadByChat = useCallback(async (chatIdParam: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await authGet<Attachment[]>(`/api/attachments/chat/${chatIdParam}`);
      if (result.error) {
        setError(result.error);
        setAttachments([]);
      } else {
        setAttachments(result.data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attachments");
      setAttachments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const getById = useCallback(async (id: string): Promise<Attachment | null> => {
    try {
      setError(null);
      const result = await authGet<Attachment>(`/api/attachments/${id}`);
      if (result.error) {
        setError(result.error);
        return null;
      }
      return result.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attachment");
      return null;
    }
  }, []);

  const deleteAttachment = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null);
      const result = await authJson(`/api/attachments/${id}`, "DELETE");
      if (result.error) {
        setError(result.error);
        return false;
      }
      // Remove from local state
      setAttachments((prev) => prev.filter((att) => att.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete attachment");
      return false;
    }
  }, []);

  const refresh = useCallback(async () => {
    if (chatId) {
      await loadByChat(chatId);
    }
  }, [chatId, loadByChat]);

  return {
    attachments,
    loading,
    error,
    loadByMessage,
    loadByChat,
    getById,
    deleteAttachment,
    refresh,
  };
}



































