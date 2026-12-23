import { useRef, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { CALENDAR_MONTHS, CALENDAR_MONTH_SHORT } from '@/utils/date';
import { useOutsideClick } from '@/hooks/useOutsideClick';

export function CalendarFilter({ selectedYear, selectedMonth, onSelectPeriod }) {
  const [open, setOpen] = useState(false);
  const [displayYear, setDisplayYear] = useState(selectedYear);
  const [yearListOpen, setYearListOpen] = useState(false);
  const wrapperRef = useRef(null);
  const yearOptions = Array.from({ length: 21 }, (_, index) => displayYear - 10 + index)
    .filter((year) => year >= 1 && year <= 9999);

  useOutsideClick(wrapperRef, () => setOpen(false), open);

  const periodLabel = `${CALENDAR_MONTHS[selectedMonth - 1]} ${selectedYear}`;

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setDisplayYear(selectedYear);
        setYearListOpen(false);
      }
      return next;
    });
  };

  const handleYearChange = (nextYear) => {
    if (!Number.isInteger(nextYear) || nextYear < 1 || nextYear > 9999) return;
    setDisplayYear(nextYear);
    onSelectPeriod(nextYear, selectedMonth);
  };

  return (
    <div className={`dashboard-date-filter${open ? ' is-open' : ''}`} ref={wrapperRef}>
      <button
        type="button"
        className="dashboard-date"
        id="dashboardDateBtn"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={handleToggle}
      >
        <CalendarDays size={16} />
        <span id="dashboardDateLabel">{periodLabel}</span>
        <ChevronDown size={15} className="date-chevron" />
      </button>

      {open && (
        <div
          className="dashboard-calendar-popover"
          role="dialog"
          aria-label="Filter dashboard metrics by month and year"
        >
          <div className="calendar-year-row">
            <button
              type="button"
              className="calendar-year-nav"
              aria-label="Previous year"
              onClick={() => handleYearChange(displayYear - 1)}
            >
              &lsaquo;
            </button>
            <button
              type="button"
              className="calendar-year-current"
              aria-label="Select year"
              aria-expanded={yearListOpen}
              aria-haspopup="listbox"
              onClick={() => setYearListOpen((wasOpen) => !wasOpen)}
            >
              {displayYear}
              <ChevronDown size={13} className={yearListOpen ? 'is-rotated' : ''} />
            </button>
            <button
              type="button"
              className="calendar-year-nav"
              aria-label="Next year"
              onClick={() => handleYearChange(displayYear + 1)}
            >
              &rsaquo;
            </button>
          </div>

          {yearListOpen && (
            <div className="calendar-year-list" role="listbox" aria-label="Years">
              {yearOptions.map((year) => (
                <button
                  key={year}
                  type="button"
                  role="option"
                  aria-selected={year === displayYear}
                  className={`calendar-year-option${year === displayYear ? ' is-selected' : ''}`}
                  onClick={() => {
                    handleYearChange(year);
                    setYearListOpen(false);
                  }}
                >
                  {year}
                </button>
              ))}
            </div>
          )}

          <div className="calendar-months-grid">
            {CALENDAR_MONTH_SHORT.map((shortName, index) => {
              const monthNumber = index + 1;
              const isSelected = displayYear === selectedYear && monthNumber === selectedMonth;
              return (
                <button
                  key={shortName}
                  type="button"
                  className={`calendar-month-btn${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    onSelectPeriod(displayYear, monthNumber);
                    setOpen(false);
                  }}
                >
                  {shortName}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
