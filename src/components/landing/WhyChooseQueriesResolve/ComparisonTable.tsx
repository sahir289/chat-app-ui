import { comparisonColumns, comparisonData } from "@/constants/data";
import { StatusIcon } from "./StatusIcon";

type ComparisonColumnKey = (typeof comparisonColumns)[number]["key"];

export function ComparisonTable() {
  return (
    <div className="overflow-hidden rounded-[24px] border border-neutral-200 bg-white">
      <div className="sm:hidden">
        {comparisonData.map((row, rowIndex) => (
          <div
            key={row.feature}
            className={`px-4 py-4 ${
              rowIndex !== comparisonData.length - 1
                ? "border-b border-neutral-200"
                : ""
            }`}
          >
            <p className="text-sm font-semibold text-[#242424]">
              {row.feature}
            </p>

            <div className="mt-3 space-y-2">
              {comparisonColumns.map((column) => {
                const status = row[column.key as ComparisonColumnKey];
                return (
                  <div
                    key={column.key}
                    className="flex items-center justify-between gap-3 rounded-lg bg-neutral-50 px-3 py-2"
                  >
                    <span className="text-xs text-neutral-700">
                      {column.label}
                    </span>
                    <StatusIcon status={status} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[620px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-200">
              <th className="w-[35%] px-5 py-[22px] text-left text-base font-semibold leading-[1.18] tracking-[-0.02em] text-[#242424] md:text-lg xl:text-[20px] xl:tracking-[-0.04em]">
                Feature
              </th>

              {comparisonColumns.map((column) => (
                <th
                  key={column.key}
                  className="w-[21.66%] font-semibold border-l border-neutral-200 px-4 py-[22px] text-center text-sm font-normal text-neutral-800 md:text-base lg:text-lg xl:text-xl"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {comparisonData.map((row) => (
              <tr key={row.feature}>
                <td className="px-5 py-[16px] text-left text-base font-normal text-neutral-600 lg:text-lg xl:text-[18px]">
                  {row.feature}
                </td>

                {comparisonColumns.map((column) => (
                  <td
                    key={column.key}
                    className="border-l border-neutral-200 px-4 py-[10px] text-center text-base font-normal text-neutral-800 lg:text-lg xl:text-xl"
                  >
                    <StatusIcon
                      status={row[column.key as ComparisonColumnKey]}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
