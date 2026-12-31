import { Skeleton } from "@/components/ui/skeleton";

import {
  TableCell,
  TableRow,
} from "@/components/ui/table";

function ApplicationTableSkeleton({ rows = 5 }) {
  return (
    <>
      {Array.from({ length: rows }, (_, index) => (
        <TableRow key={index} aria-hidden="true">

          {/* Company */}
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>

          {/* Position */}
          <TableCell>
            <Skeleton className="h-4 w-40" />
          </TableCell>

          {/* Location */}
          <TableCell>
            <Skeleton className="h-4 w-24" />
          </TableCell>

          {/* Status */}
          <TableCell>
            <Skeleton className="h-6 w-20 rounded-full" />
          </TableCell>

          {/* Applied date */}
          <TableCell>
            <Skeleton className="h-4 w-28" />
          </TableCell>

          {/* Actions */}
          <TableCell>
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-md" />
              <Skeleton className="size-8 rounded-md" />
            </div>
          </TableCell>

        </TableRow>
      ))}
    </>
  );
}

export default ApplicationTableSkeleton;