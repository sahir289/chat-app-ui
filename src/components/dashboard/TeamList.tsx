"use client";

import { logger } from "@/utils/logger";
import { useEffect, useRef, useState } from "react";
import { authGet, authJson , getAuthUser } from "@/utils/authClient";
import { EmptyState } from "../shared/EmptyState";
import { Button } from "../shared/Button";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import { EditAgentModal } from "./EditAgentModal";
import { Table, Tag, ConfigProvider, Space } from "antd";
import type { ColumnsType } from "antd/es/table";
import Image from "next/image";

type TeamMember = {
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN" | "AGENT";
  isOwner: boolean;
  isActive: boolean;
  avatarUrl: string | null;
  lastSeen: string | null;
  createdAt: string;
};

type PaginationData = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type TeamListResponse = {
  data: TeamMember[];
  pagination: PaginationData;
};

interface TeamListProps {
  refreshTrigger?: number;
  onTeamMemberUpdated?: () => void;
}

export function TeamList({ refreshTrigger, onTeamMemberUpdated }: TeamListProps) {
  const { error: showError, warning } = useToast();
  const { confirm } = useConfirmation();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<"SUPER_ADMIN" | "ADMIN" | "AGENT" | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(3);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [editingAgent, setEditingAgent] = useState<TeamMember | null>(null);
  const previousRefreshTriggerRef = useRef<number | undefined>(refreshTrigger);

  // Allow agent access control for all companies (Pro and Free)
  // Admin can grant access to agents regardless of subscription tier
  const canEditAgentAccess = (member: TeamMember) => {
    if (member.role !== "AGENT") return false;
    return true; // Allow editing access for all agents
  };

  useEffect(() => {
    const user = getAuthUser();
    if (user) {
      setCurrentUserId(user.id);
      setCurrentUserRole(user.role);
    }
  }, []);

  useEffect(() => {
    const refreshChanged = previousRefreshTriggerRef.current !== refreshTrigger;
    previousRefreshTriggerRef.current = refreshTrigger;

    if (refreshChanged && currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    const loadTeam = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await authGet<TeamListResponse>(`/api/users?page=${currentPage}&limit=${pageSize}`);
        if (result.error || !result.data) {
          throw new Error(result.error || "Failed to load team members");
        }
        
        // Set members and pagination with null checks
        setMembers(result.data.data || []);
        setPagination(result.data.pagination || null);
      } catch (err) {
        logger.error("[TeamList] Failed to load team", err);
        setError(err instanceof Error ? err.message : "Failed to load team members");
        setMembers([]);
        setPagination(null);
      } finally {
        setLoading(false);
      }
    };

    void loadTeam();
  }, [refreshTrigger, currentPage, pageSize]);

  const handleDeactivate = async (userId: string, isActive: boolean) => {
    // Double-check admin role before proceeding
    if (currentUserRole !== "ADMIN") {
      warning("Only admins can deactivate users.");
      return;
    }

    const confirmed = await confirm({
      title: isActive ? "Deactivate User" : "Activate User",
      message: `Are you sure you want to ${isActive ? "deactivate" : "activate"} this user?`,
      confirmText: isActive ? "Deactivate" : "Activate",
      cancelText: "Cancel",
      variant: "warning",
    });
    
    if (!confirmed) {
      return;
    }

    try {
      const result = await authJson<{ isActive: boolean }>(
        `/api/users/${userId}/activate`,
        "PATCH"
      );
      if (result.error) {
        // Handle 403 Forbidden specifically
        if (result.error.includes("Forbidden") || result.error.includes("403")) {
          warning("You don't have permission to perform this action. Only admins can deactivate users.");
          return;
        }
        throw new Error(result.error);
      }

      // Refresh the list to get updated data
      const refreshResult = await authGet<TeamListResponse>(`/api/users?page=${currentPage}&limit=${pageSize}`);
      if (refreshResult.data) {
        setMembers(refreshResult.data.data || []);
        setPagination(refreshResult.data.pagination || null);
      } else {
        // Fallback: update local state
        setMembers((prev) =>
          prev.map((m) => (m.id === userId ? { ...m, isActive: result.data?.isActive ?? !isActive } : m))
        );
      }
      
      // Notify parent component to refresh agent count in InviteAgentForm
      if (onTeamMemberUpdated) {
        onTeamMemberUpdated();
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update user status");
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatLastSeen = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
  };

  const columns: ColumnsType<TeamMember> = [
    {
      title: "Name",
      key: "name",
      render: (_: unknown, record: TeamMember) => {
        const isCurrentUser = record.id === currentUserId;
        // Only use avatarUrl if it's a valid HTTP/HTTPS URL
        const isValidAvatarUrl = record.avatarUrl && 
          (record.avatarUrl.startsWith('http://') || record.avatarUrl.startsWith('https://'));
        
        return (
          <div className="flex items-center gap-3">
            {isValidAvatarUrl && record.avatarUrl ? (
              <Image
                width={32}
                height={32}
                key={record.avatarUrl}
                src={record.avatarUrl}
                alt={record.name || record.email}
                className="h-8 w-8 rounded-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-700">
                {(record.name || record.email).charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-sm font-medium text-slate-900">
                {record.name || record.email}
                {isCurrentUser && (
                  <span className="ml-2 text-xs text-slate-500">(You)</span>
                )}
              </div>
              {record.isOwner && (
                <span className="text-xs text-slate-500">Owner</span>
              )}
            </div>
          </div>
        );
      },
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text: string) => (
        <span className="text-sm text-slate-600">{text}</span>
      ),
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role: string) => (
        <Tag
          color={role === "ADMIN" ? "purple" : "blue"}
          className="rounded-full"
        >
          {role}
        </Tag>
      ),
      responsive: ["md", "lg", "xl"],
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "green" : "default"} className="rounded-full">
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
      responsive: ["sm", "md", "lg", "xl"],
    },
    {
      title: "Last Seen",
      dataIndex: "lastSeen",
      key: "lastSeen",
      render: (text: string | null) => (
        <span className="text-sm text-slate-600">{formatLastSeen(text)}</span>
      ),
      responsive: ["lg", "xl"],
    },
    {
      title: "Joined",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text: string) => (
        <span className="text-sm text-slate-600">{formatDate(text)}</span>
      ),
      responsive: ["lg", "xl"],
      sorter: (a, b) => {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: TeamMember) => {
        const isCurrentUser = record.id === currentUserId;
        const canDeactivate = currentUserRole === "ADMIN" && !record.isOwner && !isCurrentUser;

        if (!canDeactivate) {
          return (
            <span className="text-xs text-slate-400">
              {record.isOwner ? "Owner" : "—"}
            </span>
          );
        }

        return (
          <Space size="small">
            {canEditAgentAccess(record) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setEditingAgent(record)}
                className="text-xs"
              >
                Edit Access
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleDeactivate(record.id, record.isActive)}
              className="text-xs"
            >
              {record.isActive ? "Deactivate" : "Activate"}
            </Button>
          </Space>
        );
      },
      responsive: ["xs", "sm", "md", "lg", "xl"],
    },
  ];

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
        <p className="text-sm font-medium text-rose-800">Error: {error}</p>
      </div>
    );
  }

  return (
    <>
      <ConfigProvider
        theme={{
          token: {
            borderRadius: 8,
            colorPrimary: "#6366f1",
          },
        }}
      >
        {!members || members.length === 0 ? (
          <EmptyState
            title="No team members"
            message="Invite agents to get started. They will appear here once they accept the invite."
          />
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={members}
                rowKey="id"
                loading={loading}
                pagination={{
                  current: currentPage,
                  pageSize: pageSize,
                  total: pagination?.total || 0,
                  showSizeChanger: true,
                  pageSizeOptions: ["3", "10", "20", "50"],
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} member${total !== 1 ? "s" : ""}`,
                  onChange: (page, size) => {
                    setCurrentPage(page);
                    if (size !== pageSize) {
                      setPageSize(size);
                      setCurrentPage(1);
                    }
                  },
                  onShowSizeChange: (_current, size) => {
                    setPageSize(size);
                    setCurrentPage(1);
                  },
                  responsive: true,
                }}
                scroll={{ x: "max-content" }}
                className="ant-table-responsive"
              />
            </div>
          </div>
        )}
      </ConfigProvider>

      {editingAgent && (
        <EditAgentModal
          agentId={editingAgent.id}
          agentName={editingAgent.name || editingAgent.email}
          agentEmail={editingAgent.email}
          isOpen={!!editingAgent}
          onClose={() => setEditingAgent(null)}
          onUpdated={() => {
            setEditingAgent(null);
            // Refresh the list
            const loadTeam = async () => {
              try {
                setLoading(true);
                setError(null);
                const result = await authGet<TeamListResponse>(`/api/users?page=${currentPage}&limit=${pageSize}`);
                if (result.error || !result.data) {
                  throw new Error(result.error || "Failed to load team members");
                }
                setMembers(result.data.data || []);
                setPagination(result.data.pagination || null);
              } catch (err) {
                logger.error("[TeamList] Failed to load team", err);
                setError(err instanceof Error ? err.message : "Failed to load team members");
              } finally {
                setLoading(false);
              }
            };
            void loadTeam();
          }}
        />
      )}
    </>
  );
}

