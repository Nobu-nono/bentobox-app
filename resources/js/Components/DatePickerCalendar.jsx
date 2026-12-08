import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const parseLocalDate = (dateStr) => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
};

const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export default function DatePickerCalendar({
    id = 'date-picker',
    value,
    minDate,
    durationDays = 1,
    onChange,
    className = '',
}) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const selectedDate = useMemo(() => parseLocalDate(value) || new Date(), [value]);

    const [viewMonth, setViewMonth] = useState(
        () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );

    useEffect(() => {
        if (isOpen) {
            const target = parseLocalDate(value) || new Date();
            setViewMonth(new Date(target.getFullYear(), target.getMonth(), 1));
        }
    }, [isOpen, value]);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const rangeEndStr = useMemo(() => {
        if (!value || !durationDays) return value;
        const start = parseLocalDate(value);
        if (!start) return value;
        start.setDate(start.getDate() + Number(durationDays) - 1);
        return toDateString(start);
    }, [value, durationDays]);

    const minMonthDate = useMemo(() => {
        const min = parseLocalDate(minDate);
        return min ? new Date(min.getFullYear(), min.getMonth(), 1) : null;
    }, [minDate]);

    const canGoPrev = useMemo(() => {
        if (!minMonthDate) return true;
        return (
            viewMonth.getFullYear() > minMonthDate.getFullYear() ||
            (viewMonth.getFullYear() === minMonthDate.getFullYear() &&
                viewMonth.getMonth() > minMonthDate.getMonth())
        );
    }, [viewMonth, minMonthDate]);

    const calendarCells = useMemo(() => {
        const year = viewMonth.getFullYear();
        const month = viewMonth.getMonth();
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const cells = [];
        for (let i = 0; i < firstDayOfWeek; i += 1) {
            cells.push(null);
        }
        for (let day = 1; day <= daysInMonth; day += 1) {
            const dateObj = new Date(year, month, day);
            cells.push({
                day,
                dateStr: toDateString(dateObj),
            });
        }
        return cells;
    }, [viewMonth]);

    const monthTitle = viewMonth.toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
    });

    const formattedDisplay = useMemo(() => {
        const parsed = parseLocalDate(value);
        if (!parsed) return 'Pilih tanggal';
        return parsed.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }, [value]);

    const handlePrevMonth = () => {
        if (!canGoPrev) return;
        setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };

    const handleSelectDate = (dateStr) => {
        onChange(dateStr);
        setIsOpen(false);
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                id={id}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`mt-1 flex w-full items-center justify-between rounded-lg border bg-white px-3 py-2 text-left text-sm text-stone-900 shadow-sm transition sm:w-64 ${
                    isOpen
                        ? 'border-red-500 ring-1 ring-red-500'
                        : 'border-stone-300 hover:border-red-400 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500'
                }`}
            >
                <span className="font-medium">{formattedDisplay}</span>
                <Calendar className="h-4 w-4 text-red-600" />
            </button>

            {isOpen && (
                <div className="absolute left-0 top-full z-30 mt-2 w-80 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl">
                    {/* Header Bulan */}
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={handlePrevMonth}
                            disabled={!canGoPrev}
                            aria-label="Bulan sebelumnya"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-stone-200 disabled:hover:bg-white disabled:hover:text-stone-600"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>

                        <span className="text-sm font-extrabold capitalize text-stone-900">
                            {monthTitle}
                        </span>

                        <button
                            type="button"
                            onClick={handleNextMonth}
                            aria-label="Bulan berikutnya"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Nama Hari */}
                    <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                        {WEEKDAYS.map((dayName) => (
                            <span
                                key={dayName}
                                className="py-1 text-[11px] font-bold uppercase tracking-wider text-stone-400"
                            >
                                {dayName}
                            </span>
                        ))}
                    </div>

                    {/* Tanggal */}
                    <div className="mt-1 grid grid-cols-7 gap-1">
                        {calendarCells.map((cell, index) => {
                            if (!cell) {
                                return <div key={`empty-${index}`} className="h-9" />;
                            }

                            const isDisabled = Boolean(minDate && cell.dateStr < minDate);
                            const isStart = cell.dateStr === value;
                            const isEnd = cell.dateStr === rangeEndStr && durationDays > 1;
                            const isInRange =
                                Boolean(value && rangeEndStr) &&
                                cell.dateStr > value &&
                                cell.dateStr <= rangeEndStr;

                            return (
                                <button
                                    key={cell.dateStr}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => handleSelectDate(cell.dateStr)}
                                    className={`flex h-9 w-full items-center justify-center rounded-full text-xs transition ${
                                        isDisabled
                                            ? 'cursor-not-allowed text-stone-300'
                                            : isStart
                                              ? 'bg-red-600 font-extrabold text-white shadow-sm'
                                              : isEnd
                                                ? 'border border-red-300 bg-red-100 font-bold text-red-700'
                                                : isInRange
                                                  ? 'bg-red-50 font-semibold text-red-700 hover:bg-red-100'
                                                  : 'font-medium text-stone-700 hover:bg-red-50 hover:text-red-600'
                                    }`}
                                >
                                    {cell.day}
                                </button>
                            );
                        })}
                    </div>

                    {/* Legend */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                            Mulai Kirim
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full border border-red-300 bg-red-50" />
                            Periode {durationDays} Hari
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
