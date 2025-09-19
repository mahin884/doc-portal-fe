'use client'

import React from 'react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { X, Search, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'

const FilterBar = ({
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  className,
  showActiveFilters = true
}) => {
  const activeFilters = filters.filter(filter =>
    filter.value && filter.value !== filter.defaultValue
  )

  const clearFilter = (filter) => {
    filter.onChange?.(filter.defaultValue || '')
  }

  const clearAllFilters = () => {
    onSearchChange?.('')
    filters.forEach(filter => {
      filter.onChange?.(filter.defaultValue || '')
    })
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search and Filters Row */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search Input */}
        <div className="relative min-w-[250px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filter Selects */}
        {filters.map((filter, index) => (
          <Select
            key={filter.key || index}
            value={filter.value || filter.defaultValue || ''}
            onValueChange={filter.onChange}
          >
            <SelectTrigger className="w-[180px]">
              <div className="flex items-center gap-2">
                {filter.icon && <filter.icon className="h-4 w-4" />}
                <SelectValue placeholder={filter.placeholder || 'Select...'} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={filter.defaultValue || ''}>
                {filter.defaultLabel || 'All'}
              </SelectItem>
              {filter.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    {option.icon && <option.icon className="h-4 w-4" />}
                    <span>{option.label}</span>
                    {option.count !== undefined && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {option.count}
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}

        {/* Clear Filters Button */}
        {activeFilters.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearAllFilters}
            className="h-10"
          >
            <X className="h-4 w-4 mr-2" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {showActiveFilters && activeFilters.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Active filters:</span>

          {searchTerm && (
            <Badge variant="secondary" className="gap-1">
              Search: "{searchTerm}"
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 hover:bg-transparent"
                onClick={() => onSearchChange?.('')}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          )}

          {activeFilters.map((filter, index) => {
            const selectedOption = filter.options?.find(opt => opt.value === filter.value)
            return (
              <Badge key={filter.key || index} variant="secondary" className="gap-1">
                {filter.label}: {selectedOption?.label || filter.value}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 hover:bg-transparent"
                  onClick={() => clearFilter(filter)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default FilterBar