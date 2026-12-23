import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export function AnalyticsChart({ data = [], periodLabel }) {
  const [mode, setMode] = useState('bar');
  const scrollRef = useRef(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const { isDark } = useTheme();

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#243857' : '#e6eaf0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f1e36' : '#ffffff',
    border: `1px solid ${gridColor}`,
    borderRadius: 10,
    fontSize: 12,
    color: isDark ? '#f1f5f9' : '#1d2939',
  };

  const updateScrollAvailability = useCallback(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const maxScrollLeft = scrollContainer.scrollWidth - scrollContainer.clientWidth;
    setCanScrollPrevious(scrollContainer.scrollLeft > 1);
    setCanScrollNext(scrollContainer.scrollLeft < maxScrollLeft - 1);
  }, []);

  useLayoutEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    scrollContainer.scrollLeft = data.length > 6 ? scrollContainer.scrollWidth : 0;
    updateScrollAvailability();
  }, [data, updateScrollAvailability]);

  const scrollMonths = (direction) => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    scrollContainer.scrollBy({
      left: scrollContainer.clientWidth * direction,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
    <section className="analytics-chart-card" aria-label="12-month delivery trend chart">
      <div className="analytics-chart-header">
        <div>
          <h3>Delivery Trend</h3>
          <span className="section-subtitle">12 months ending {periodLabel}</span>
        </div>
        <div className="analytics-chart-controls">
          <div className="chart-scroll-controls" role="group" aria-label="Delivery trend month navigation">
            <button
              type="button"
              className="chart-scroll-btn"
              aria-label="Show previous six months"
              aria-controls="deliveryTrendScroll"
              disabled={!canScrollPrevious}
              onClick={() => scrollMonths(-1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="chart-scroll-btn"
              aria-label="Show next six months"
              aria-controls="deliveryTrendScroll"
              disabled={!canScrollNext}
              onClick={() => scrollMonths(1)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="chart-mode-toggle" role="tablist" aria-label="Chart display mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'bar'}
              className={`chart-mode-btn${mode === 'bar' ? ' is-active' : ''}`}
              onClick={() => setMode('bar')}
            >
              Bar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'area'}
              className={`chart-mode-btn${mode === 'area' ? ' is-active' : ''}`}
              onClick={() => setMode('area')}
            >
              Area
            </button>
          </div>
        </div>
      </div>

      <div className="analytics-chart-body">
        <div
          className="analytics-chart-scroll"
          ref={scrollRef}
          id="deliveryTrendScroll"
          role="region"
          aria-label="Delivery trend chart, showing six months at a time"
          tabIndex={0}
          onScroll={updateScrollAvailability}
        >
          <div
            className="analytics-chart-scroll-content"
            style={{ width: `${Math.max(1, data.length / 6) * 100}%` }}
          >
            <ResponsiveContainer width="100%" height="100%">
              {mode === 'bar' ? (
                <BarChart data={data} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="period" tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="completed" name="Completed" fill="#16A477" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="active" name="In Progress" fill="#398FE8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" name="Pending" fill="#E39D27" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={data} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="period" tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="completed" name="Completed" stroke="#16A477" fill="rgba(22,164,119,0.2)" strokeWidth={2} />
                  <Area type="monotone" dataKey="active" name="In Progress" stroke="#398FE8" fill="rgba(57,143,232,0.18)" strokeWidth={2} />
                  <Area type="monotone" dataKey="pending" name="Pending" stroke="#E39D27" fill="rgba(227,157,39,0.16)" strokeWidth={2} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
