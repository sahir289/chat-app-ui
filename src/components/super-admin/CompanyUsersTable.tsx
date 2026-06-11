import { Card } from "@/components/shared/Card";
import { Table, Tag, ConfigProvider } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Mail, Calendar, CheckCircle, AlertCircle, UserCog, UserCheck } from "lucide-react";
import Link from "next/link";
import type { CompanyUser } from "./types";

interface CompanyUsersTableProps {
  users: CompanyUser[];
}

export function CompanyUsersTable({ users }: CompanyUsersTableProps) {
  if (users.length === 0) {
    return null;
  }

  const columns: ColumnsType<CompanyUser> = [
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)] text-sm font-semibold text-white shadow-md shadow-slate-900/10">
            {record.name?.charAt(0).toUpperCase() || record.email.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-slate-900">{record.name || "No name"}</div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <Mail className="h-3 w-3" />
              <Link
                href={`mailto:${record.email}`}
                className="text-slate-600 transition-colors hover:text-[var(--color-primary)]"
              >
                {record.email}
              </Link>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Role",
      key: "role",
      dataIndex: "role",
      render: (role) => (
        <Tag
          icon={role === "ADMIN" ? <UserCog className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
          className={
            role === "ADMIN"
              ? "font-semibold !border-[color-mix(in_srgb,var(--color-primary-light)_40%,white)] !bg-[color-mix(in_srgb,var(--color-primary-light)_16%,white)] !text-[var(--color-primary)]"
              : "font-semibold !border-slate-200 !bg-slate-50 !text-slate-700"
          }
        >
          {role}
        </Tag>
      ),
    },
    {
      title: "Status",
      key: "status",
      dataIndex: "isActive",
      render: (isActive) =>
        isActive ? (
          <Tag color="green" icon={<CheckCircle className="h-3 w-3" />} className="font-semibold">
            Active
          </Tag>
        ) : (
          <Tag icon={<AlertCircle className="h-3 w-3" />} className="font-semibold">
            Inactive
          </Tag>
        ),
    },
    {
      title: "Joined",
      key: "createdAt",
      dataIndex: "createdAt",
      render: (date) => (
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>{new Date(date).toLocaleDateString()}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="mt-6">
      <Card className="overflow-hidden p-0">
        <div className="p-6 pb-4">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Company Users</h2>
            <p className="text-xs text-slate-500 mt-1">
              {users.length} {users.length === 1 ? "user" : "users"} in this company
            </p>
          </div>
        </div>
        <ConfigProvider
          theme={{
            token: {
              borderRadius: 8,
              colorPrimary: "#292555",
            },
          }}
        >
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={users}
              rowKey="id"
              pagination={{
                pageSize: 4,
                showSizeChanger: false,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} ${total === 1 ? "user" : "users"}`,
                responsive: true,
              }}
              scroll={{ x: "max-content" }}
              className="ant-table-responsive"
            />
          </div>
        </ConfigProvider>
      </Card>
    </div>
  );
}

