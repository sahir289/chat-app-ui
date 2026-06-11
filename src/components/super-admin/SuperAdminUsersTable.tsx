"use client";

import Image from "next/image";
import { AlertCircle, Building2, Calendar, Mail, User, UserCheck, UserCog } from "lucide-react";
import { ConfigProvider, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

import type { SuperAdminUser } from "@/components/super-admin/types";
import { formatDate } from "@/components/super-admin/utils";

type SuperAdminUsersTableProps = {
    loading: boolean;
    pageSize: number;
    users: SuperAdminUser[];
    onPageSizeChange: (pageSize: number) => void;
};

function getRoleIcon(role: string) {
    switch (role) {
        case "ADMIN":
            return <UserCog className="h-3 w-3" />;
        case "AGENT":
            return <UserCheck className="h-3 w-3" />;
        default:
            return <User className="h-3 w-3" />;
    }
}

const columns: ColumnsType<SuperAdminUser> = [
    {
        title: "User",
        key: "user",
        sorter: (a, b) => {
            const nameA = (a.name || a.email || "").toLowerCase();
            const nameB = (b.name || b.email || "").toLowerCase();
            return nameA.localeCompare(nameB);
        },
        render: (_, record) => {
            const hasValidAvatarUrl =
                Boolean(record.avatarUrl) &&
                (record.avatarUrl!.startsWith("http://") || record.avatarUrl!.startsWith("https://"));

            return (
                <div className="flex items-center gap-3">
                    {hasValidAvatarUrl && record.avatarUrl ? (
                        <Image
                            width={40}
                            height={40}
                            key={record.avatarUrl}
                            src={record.avatarUrl}
                            alt={record.name || record.email}
                            className="h-10 w-10 rounded-full"
                            onError={(event) => {
                                (event.target as HTMLImageElement).style.display = "none";
                            }}
                        />
                    ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)] text-sm font-semibold text-white shadow-md shadow-slate-900/10">
                            {(record.name || record.email).charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <div className="font-semibold text-slate-900">{record.name || "No name"}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail className="h-3 w-3" />
                            <span>{record.email}</span>
                        </div>
                    </div>
                </div>
            );
        },
        responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
        title: "Company",
        key: "company",
        sorter: (a, b) => {
            const companyA = (a.company?.name || "").toLowerCase();
            const companyB = (b.company?.name || "").toLowerCase();
            return companyA.localeCompare(companyB);
        },
        render: (_, record) =>
            record.company ? (
                <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <span className="text-sm text-slate-700">{record.company.name}</span>
                </div>
            ) : (
                <span className="text-xs text-slate-400">No company</span>
            ),
        responsive: ["md", "lg", "xl"],
    },
    {
        title: "Role",
        key: "role",
        dataIndex: "role",
        sorter: (a, b) => a.role.localeCompare(b.role),
        render: (role: string) => (
            <Tag
                icon={getRoleIcon(role)}
                className={
                    role === "ADMIN"
                        ? "font-semibold !border-[color-mix(in_srgb,var(--color-primary-light)_40%,white)] !bg-[color-mix(in_srgb,var(--color-primary-light)_16%,white)] !text-[var(--color-primary)]"
                        : "font-semibold !border-slate-200 !bg-slate-50 !text-slate-700"
                }
            >
                {role}
            </Tag>
        ),
        responsive: ["sm", "md", "lg", "xl"],
    },
    {
        title: "Status",
        key: "status",
        dataIndex: "isActive",
        sorter: (a, b) => Number(a.isActive) - Number(b.isActive),
        render: (isActive: boolean) =>
            isActive ? (
                <Tag color="green" icon={<UserCheck className="h-3 w-3" />} className="font-semibold">
                    Active
                </Tag>
            ) : (
                <Tag icon={<AlertCircle className="h-3 w-3" />} className="font-semibold">
                    Inactive
                </Tag>
            ),
        responsive: ["xs", "sm", "md", "lg", "xl"],
    },
    {
        title: "Created",
        key: "createdAt",
        dataIndex: "createdAt",
        sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        render: (date: string) => (
            <div className="flex items-center gap-2 text-sm text-slate-600">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>{formatDate(date)}</span>
            </div>
        ),
        responsive: ["lg", "xl"],
    },
];

export function SuperAdminUsersTable({
    loading,
    pageSize,
    users,
    onPageSizeChange,
}: SuperAdminUsersTableProps) {
    return (
        <ConfigProvider
            theme={{
                token: {
                    borderRadius: 12,
                    colorPrimary: "#292555",
                    fontSize: 14,
                },
            }}
        >
            <div className="overflow-x-auto">
                <Table
                    columns={columns}
                    dataSource={users}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        pageSize,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "20", "50", "100"],
                        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} users`,
                        onShowSizeChange: (_, size) => {
                            onPageSizeChange(size);
                        },
                        responsive: true,
                        className: "ant-pagination-custom",
                    }}
                    scroll={{ x: "max-content" }}
                    className="ant-table-responsive"
                    rowClassName="transition-colors hover:bg-slate-50"
                />
            </div>
        </ConfigProvider>
    );
}
