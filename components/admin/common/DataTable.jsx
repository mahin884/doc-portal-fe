'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MoreHorizontal, Search } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

const DataTable = ({
  title,
  data = [],
  columns = [],
  loading = false,
  emptyMessage = 'No data found',
  searchPlaceholder = 'Search...',
  searchTerm = '',
  onSearchChange,
  filters,
  actions,
  className,
  showSearch = true,
  children
}) => {
  const itemCount = data.length

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <CardTitle className="text-xl font-semibold">
              {title}
            </CardTitle>
            {itemCount > 0 && (
              <Badge variant="secondary" className="text-sm">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </Badge>
            )}
          </div>

          {/* Filters and Search */}
          <div className="flex items-center gap-3 flex-wrap">
            {children}
            {filters}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {loading ? (
          <div className="p-6">
            <TableSkeleton columns={columns.length} />
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search className="w-12 h-12 text-muted-foreground/50 mb-4" />
            <div className="text-lg font-medium text-muted-foreground mb-2">
              No Results Found
            </div>
            <p className="text-sm text-muted-foreground max-w-md">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((column, index) => (
                    <TableHead
                      key={column.key || index}
                      className={cn(
                        column.className,
                        column.sortable && 'cursor-pointer hover:bg-muted/50'
                      )}
                      style={{ width: column.width }}
                    >
                      {column.header}
                    </TableHead>
                  ))}
                  {actions && (
                    <TableHead className="w-[100px]">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((item, rowIndex) => (
                  <TableRow key={item.id || item._id || rowIndex} className="hover:bg-muted/50">
                    {columns.map((column, colIndex) => (
                      <TableCell
                        key={column.key || colIndex}
                        className={column.cellClassName}
                      >
                        {column.render ? column.render(item, rowIndex) : item[column.key]}
                      </TableCell>
                    ))}
                    {actions && (
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0"
                            >
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-[160px]">
                            {actions.map((action, actionIndex) => (
                              <React.Fragment key={actionIndex}>
                                {action.separator && <DropdownMenuSeparator />}
                                <DropdownMenuItem
                                  className={cn(
                                    action.className,
                                    action.variant === 'destructive' && 'text-destructive focus:text-destructive'
                                  )}
                                  onClick={() => action.onClick?.(item)}
                                  disabled={action.disabled?.(item)}
                                >
                                  {action.icon && <action.icon className="mr-2 h-4 w-4" />}
                                  {action.label}
                                </DropdownMenuItem>
                              </React.Fragment>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const TableSkeleton = ({ columns = 5, rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex gap-4">
        {Array.from({ length: columns }).map((_, colIndex) => (
          <Skeleton key={colIndex} className="h-10 flex-1" />
        ))}
      </div>
    ))}
  </div>
)

export default DataTable