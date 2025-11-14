/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Button,
  DatePicker,
  InlineStack,
  Layout,
  Popover,
} from "@shopify/polaris";
import { CalendarIcon } from "@shopify/polaris-icons";
import TopSellingProducts from "app/components/TopSellingProducts";
import TopSellingTags from "app/components/TopSellingTags";
import SummaryCard from "app/components/ui/SummaryCard";
import { useState } from "react";

interface DashboardContentProps {
  currencyCode?: string;
  statsData: Array<{
    title: string;
    value: string;
    icon: string;
    color: string;
  }>;
  topSellingTags: Array<{
    name: string;
    sales: number;
    color: string;
  }>;
  topSellingProducts: Array<{
    name: string;
    revenue: number;
  }>;
  analyticsData?: {
    totalRevenue: number;
    totalProfit: number;
    totalOrders: number;
  };
  onDateRangeChange?: (from: string, to: string) => void;
  onClearDateRange?: () => void;
  dateRangeLabel?: string;
  hasDateFilter?: boolean;
}

export function DashboardContent({
  statsData,
  topSellingTags,
  topSellingProducts,
  onDateRangeChange,
  onClearDateRange,
  dateRangeLabel = "Select date range",
  hasDateFilter = false,
  // analyticsData,
}: DashboardContentProps) {
  const [popoverActive, setPopoverActive] = useState(false);
  const [{ month, year }, setDate] = useState({
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
  });
  const [selectedDates, setSelectedDates] = useState<{
    start: Date;
    end: Date;
  }>({
    start: new Date(),
    end: new Date(),
  });

  const togglePopover = () => setPopoverActive((active) => !active);

  const handleMonthChange = (month: number, year: number) => {
    setDate({ month, year });
  };

  const handleDateSelection = (range: { start: Date; end: Date }) => {
    setSelectedDates(range);
  };

  const handleApply = () => {
    if (selectedDates.start && selectedDates.end && onDateRangeChange) {
      // Convert to ISO string format for API
      const fromDate = new Date(selectedDates.start);
      fromDate.setHours(0, 0, 0, 0);
      const toDate = new Date(selectedDates.end);
      toDate.setHours(23, 59, 59, 999);

      onDateRangeChange(fromDate.toISOString(), toDate.toISOString());
      setPopoverActive(false);
    }
  };

  const handleClearInPopover = () => {
    if (onClearDateRange) {
      onClearDateRange();
    }
    setSelectedDates({
      start: new Date(),
      end: new Date(),
    });
    setPopoverActive(false);
  };

  const formatDateRange = () => {
    if (hasDateFilter && selectedDates.start && selectedDates.end) {
      const start = selectedDates.start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      const end = selectedDates.end.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      return `${start} - ${end}`;
    }
    return dateRangeLabel;
  };

  const activator = (
    <Button icon={CalendarIcon} onClick={togglePopover}>
      {formatDateRange()}
    </Button>
  );

  return (
    <div className="">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-semibold mb-2">Welcome to QuickDropX</h1>
        <InlineStack gap="200" align="start">
          <Popover
            active={popoverActive}
            activator={activator}
            onClose={togglePopover}
            preferredAlignment="left"
          >
            <div className="p-4" style={{ minWidth: "320px" }}>
              <DatePicker
                month={month}
                year={year}
                onChange={handleDateSelection}
                onMonthChange={handleMonthChange}
                selected={selectedDates}
                allowRange
              />
              <div className="mt-4 pt-4 border-t border-gray-200">
                <InlineStack gap="200" align="end">
                  <Button
                    onClick={handleClearInPopover}
                    variant="plain"
                    size="medium"
                  >
                    Clear
                  </Button>
                  <Button
                    onClick={handleApply}
                    variant="primary"
                    size="medium"
                    disabled={!selectedDates.start || !selectedDates.end}
                  >
                    Apply
                  </Button>
                </InlineStack>
              </div>
            </div>
          </Popover>
          {/* {hasDateFilter && (
            <Button
              variant="tertiary"
              size="medium"
              onClick={onClearDateRange}
              tone="critical"
            >
              Clear
            </Button>
          )} */}
          {/* <Text as="span" variant="bodyMd" tone="subdued">
            Currency: {currencyCode}
          </Text> */}
        </InlineStack>
      </div>

      <Layout>
        {/* Stats Cards Row */}
        <Layout.Section>
          <div className="flex w-full">
            <SummaryCard stats={statsData} />
          </div>
        </Layout.Section>

        {/* Sales Overview Chart and Overview Stats */}
        {/* <Layout.Section>
          <Analytics metrics={analyticsData} />
        </Layout.Section> */}

        {/* Bottom Row - Top 5 Products and Tags */}
        <Layout.Section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <TopSellingTags topSellingTags={topSellingTags} />
            <TopSellingProducts topSellingProducts={topSellingProducts} />
          </div>
        </Layout.Section>
      </Layout>
    </div>
  );
}
