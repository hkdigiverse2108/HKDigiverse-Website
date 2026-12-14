import { useState, useRef, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import { format, parseISO, isValid, addDays } from 'date-fns';
import { Calendar, Clock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import 'react-day-picker/style.css';
import './CommonDatePicker.css';

const TIME_SLOTS = [
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30',
];

export default function CommonDatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  enableTime = false,
  timeValue = '11:00',
  onTimeChange,
  showPresets = true,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const wrapRef = useRef(null);

  const parsedDate = value ? parseISO(String(value).slice(0, 10)) : undefined;
  const selected = parsedDate && isValid(parsedDate) ? parsedDate : undefined;

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelect = (day) => {
    if (!day) return;
    onChange(format(day, 'yyyy-MM-dd'));
    if (!enableTime) setOpen(false);
  };

  const applyPreset = (daysOffset) => {
    const target = addDays(new Date(), daysOffset);
    onChange(format(target, 'yyyy-MM-dd'));
    if (!enableTime) setOpen(false);
  };

  return (
    <div className="cdp-wrap" ref={wrapRef}>
      {label && <span className="cdp-label">{label}</span>}
      <button
        type="button"
        disabled={disabled}
        className={`cdp-trigger ${open ? 'open' : ''}`}
        onClick={() => {
          if (!open && wrapRef.current) {
            const rect = wrapRef.current.getBoundingClientRect();
            setAlignRight(rect.left + 320 > window.innerWidth);
            setOpenUp(rect.bottom + 360 > window.innerHeight && rect.top > 360);
          }
          setOpen((o) => !o);
        }}
      >
        <span className="cdp-trigger-left">
          <Calendar size={16} color="#7f9f22" />
          {selected ? (
            <span>
              {format(selected, 'dd MMM yyyy')}
              {enableTime && timeValue ? ` · ${timeValue}` : ''}
            </span>
          ) : (
            <span className="cdp-placeholder">{placeholder}</span>
          )}
        </span>
        {selected && !disabled && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear date"
            className="cdp-clear"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                onChange('');
              }
            }}
          >
            <X size={12} />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className={`cdp-popover ${alignRight ? 'align-right' : ''} ${openUp ? 'open-up' : ''}`.trim()}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {showPresets && (
              <div className="cdp-presets">
                <button type="button" className="cdp-preset-btn" onClick={() => applyPreset(0)}>
                  Today
                </button>
                <button type="button" className="cdp-preset-btn" onClick={() => applyPreset(1)}>
                  Tomorrow
                </button>
                <button type="button" className="cdp-preset-btn" onClick={() => applyPreset(3)}>
                  In 3 Days
                </button>
                <button type="button" className="cdp-preset-btn" onClick={() => applyPreset(7)}>
                  Next Week
                </button>
              </div>
            )}

            <DayPicker mode="single" selected={selected} onSelect={handleSelect} showOutsideDays />

            {enableTime && (
              <div className="cdp-time-row">
                <span className="cdp-time-label">
                  <Clock size={14} /> Time
                </span>
                <select
                  className="cdp-time-select"
                  value={timeValue || '11:00'}
                  onChange={(e) => onTimeChange && onTimeChange(e.target.value)}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
