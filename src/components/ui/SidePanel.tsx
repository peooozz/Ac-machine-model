import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Layers, X } from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import { getMachineParts } from '../../data/machineRegistry';
import { getLocalizedPart } from '../../data/parts';
import { useMotorStore } from '../../store/useMotorStore';

export const SidePanel: React.FC = () => {
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const theme = useMotorStore((s) => s.theme);
  const mode = useMotorStore((s) => s.mode);
  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const hoveredPartId = useMotorStore((s) => s.hoveredPartId);
  const selectPart = useMotorStore((s) => s.selectPart);
  const setHoveredPart = useMotorStore((s) => s.setHoveredPart);

  const t = UI_TEXT[language];
  const isLight = theme === 'light';
  const parts = getMachineParts(machineType);

  const renderList = () => (
    <div className="custom-scroll max-h-[42vh] space-y-1 overflow-y-auto pr-1 md:max-h-[54vh]">
      {parts.map((part) => {
        const isSelected = selectedPartId === part.id;
        const isHovered = hoveredPartId === part.id;
        const loc = getLocalizedPart(part, language);
        return (
          <button
            key={part.id}
            type="button"
            onClick={() => selectPart(isSelected ? null : part.id)}
            onMouseEnter={() => setHoveredPart(part.id)}
            onMouseLeave={() => setHoveredPart(null)}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-all ${isSelected
              ? 'border-[#9f6729]/60 bg-[#9f6729]/12 text-slate-950 dark:border-[#d9ab73]/60 dark:bg-[#d9ab73]/12 dark:text-white'
              : isHovered
                ? 'border-black/15 bg-black/[0.05] text-slate-950 dark:border-white/15 dark:bg-white/[0.06] dark:text-white'
                : 'border-transparent bg-black/[0.02] text-slate-700 hover:bg-black/[0.05] dark:bg-white/[0.02] dark:text-zinc-300 dark:hover:bg-white/[0.05]'
              }`}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-display text-[10px] font-semibold"
              style={{
                backgroundColor: isLight
                  ? 'rgba(146, 88, 29, 0.14)'
                  : `${part.highlightColor}24`,
                color: isLight ? '#7c4d1b' : part.highlightColor,
                border: isLight
                  ? '1px solid rgba(146, 88, 29, 0.32)'
                  : `1px solid ${part.highlightColor}55`,
              }}
            >
              {part.order}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">{loc.name}</div>
              <div className="truncate text-[10px] text-slate-500 dark:text-zinc-400">
                {loc.material}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <aside className="glass-panel pointer-events-auto fixed right-5 top-28 z-20 hidden flex-col rounded-2xl md:flex">
        <button
          type="button"
          onClick={() => setDesktopExpanded((c) => !c)}
          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-left"
        >
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#9f6729] dark:text-[#d9ab73]" />
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-zinc-100">
              {t.parts} ({parts.length})
            </span>
          </div>
          {desktopExpanded ? (
            <ChevronUp className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500 dark:text-zinc-400" />
          )}
        </button>

        <AnimatePresence initial={false}>
          {desktopExpanded && (
            <motion.div
              initial={{ height: 0, width: 170, opacity: 0 }}
              animate={{ height: 'auto', width: 280, opacity: 1 }}
              exit={{ height: 0, width: 170, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden px-3 pb-3"
            >
              {renderList()}
            </motion.div>
          )}
        </AnimatePresence>
      </aside>

      {!selectedPartId && (
        <div
          className={`pointer-events-auto fixed right-3 z-20 md:hidden ${
            mode === 'WORKING' ? 'top-[100px]' : 'bottom-[106px]'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="glass-panel flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-[#f4d7b0]"
          >
            <Layers className="h-3.5 w-3.5 text-[#9f6729] dark:text-[#d9ab73]" />
            <span>{`${t.parts} (${parts.length})`}</span>
            {mobileOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      )}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="glass-panel pointer-events-auto fixed inset-x-3 bottom-40 z-30 rounded-2xl p-3.5 md:hidden"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
                {t.subassemblies}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderList()}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
