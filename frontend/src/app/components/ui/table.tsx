'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from './kit';

interface TableProps {
  headers: string[];
  rows: any[][];
  mobileCards?: React.ReactNode[];
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionText?: string;
  onEmptyAction?: () => void;
  emptyIcon?: React.ReactNode;
}

export function ResponsiveTable({
  headers,
  rows,
  mobileCards,
  currentPage,
  totalPages,
  onPageChange,
  emptyTitle = "No records found",
  emptyDescription = "There are no matching parameters stored on this page.",
  emptyActionText,
  onEmptyAction,
  emptyIcon
}: TableProps) {
  return (
    <div className="space-y-4">
      {/* Desktop view */}
      <div className="hidden md:block overflow-hidden rounded-[16px] bg-white border border-gray-200 premium-shadow">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-600">
            <thead className="bg-[#F8F9FB] border-b border-gray-200 text-xs font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-6 h-[56px] align-middle">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, rIndex) => (
                <tr key={rIndex} className="h-[56px] hover:bg-gray-50/70 transition-colors duration-150">
                  {row.map((cell, cIndex) => (
                    <td key={cIndex} className="px-6 py-2 align-middle">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="p-8">
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              actionText={emptyActionText}
              onAction={onEmptyAction}
              icon={emptyIcon}
            />
          </div>
        )}
      </div>

      {/* Mobile view */}
      <div className="block md:hidden space-y-4">
        {mobileCards && mobileCards.length > 0 ? (
          mobileCards
        ) : (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            actionText={emptyActionText}
            onAction={onEmptyAction}
            icon={emptyIcon}
          />
        )}
      </div>

      {/* Pagination panel */}
      {totalPages && totalPages > 1 && currentPage && onPageChange && (
        <div className="flex items-center justify-between border-t border-gray-100 pt-4 px-2">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 border border-[#E5E7EB] rounded-[12px] bg-white text-gray-600 disabled:opacity-40 hover:bg-[#F3F4F6] transition-colors duration-150"
            >
              <ChevronLeft className="h-[18px] w-[18px]" />
            </button>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-[#E5E7EB] rounded-[12px] bg-white text-gray-600 disabled:opacity-40 hover:bg-[#F3F4F6] transition-colors duration-150"
            >
              <ChevronRight className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
