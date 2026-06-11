import { Card } from "@/components/shared/Card";
import { Table, ConfigProvider } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Calendar, TableProperties } from "lucide-react";
import type { CompanyProperty } from "./types";

interface CompanyPropertiesTableProps {
  properties: CompanyProperty[];
}

export function CompanyPropertiesTable({ properties }: CompanyPropertiesTableProps) {
  if (properties.length === 0) {
    return null;
  }

  const columns: ColumnsType<CompanyProperty> = [
    {
      title: "Property",
      key: "property",
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-primary)] text-white shadow-md shadow-slate-900/10">
            <TableProperties className="h-5 w-5" />
          </div>
          <div>
            <div className="font-semibold text-slate-900">{record.name}</div>
            {record.domain && (
              <div className="text-xs text-slate-500 mt-0.5">{record.domain}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Created",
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
            <h2 className="text-lg font-semibold text-slate-900">Properties</h2>
            <p className="text-xs text-slate-500 mt-1">
              {properties.length} {properties.length === 1 ? "property" : "properties"} configured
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
              dataSource={properties}
              rowKey="id"
              pagination={{
                pageSize: 6,
                showSizeChanger: false,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} ${total === 1 ? "property" : "properties"}`,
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

