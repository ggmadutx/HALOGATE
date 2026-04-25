import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Column {
  key: string;
  label: string;
  className?: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface ResponsiveTableProps {
  columns: Column[];
  data: any[];
  keyField: string;
  mobileCardRender?: (row: any, index: number) => React.ReactNode;
  emptyState?: React.ReactNode;
  isLoading?: boolean;
  className?: string;
}

/**
 * ResponsiveTable - Automatically switches between table and card view on mobile
 *
 * Usage:
 * <ResponsiveTable
 *   columns={[
 *     { key: 'name', label: 'Name' },
 *     { key: 'status', label: 'Status', render: (val) => <Badge>{val}</Badge> }
 *   ]}
 *   data={items}
 *   keyField="id"
 *   mobileCardRender={(row) => <CustomMobileCard {...row} />}
 * />
 */
export function ResponsiveTable({
  columns,
  data,
  keyField,
  mobileCardRender,
  emptyState,
  isLoading = false,
  className,
}: ResponsiveTableProps) {
  if (isLoading) {
    return emptyState || <div>Loading...</div>;
  }

  if (!data || data.length === 0) {
    return (
      emptyState || <div className="text-center py-8 text-muted-foreground">No data available</div>
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className={cn("hidden md:block overflow-x-auto", className)}>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key} className={col.className}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, index) => (
              <TableRow key={row[keyField] || index}>
                {columns.map((col) => (
                  <TableCell key={col.key} className={col.className}>
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {data.map((row, index) => (
          <Card key={row[keyField] || index} className="overflow-hidden">
            <CardContent className="p-4">
              {mobileCardRender ? (
                mobileCardRender(row, index)
              ) : (
                <div className="space-y-2">
                  {columns.map((col) => (
                    <div key={col.key} className="flex justify-between items-start gap-2">
                      <span className="text-sm font-medium text-muted-foreground min-w-[100px]">
                        {col.label}:
                      </span>
                      <span className="text-sm text-right flex-1">
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
