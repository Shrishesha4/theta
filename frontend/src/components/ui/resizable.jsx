import React, { useState, useRef, useCallback } from 'react';
import { cn } from './button';

export function ResizablePanelGroup({
  children,
  direction = 'horizontal',
  className = ''
}) {
  return (
    <div
      className={cn(
        "flex w-full h-full p-2 md:p-3 gap-2 md:gap-2.5 overflow-hidden bg-stone-100/70 dark:bg-[#120f0e] transition-colors",
        direction === 'horizontal' ? 'flex-row' : 'flex-col',
        className
      )}
    >
      {children}
    </div>
  );
}

export function ResizablePanel({
  children,
  defaultSize = 280,
  minSize = 200,
  maxSize = 480,
  size,
  onResize,
  className = '',
  collapsible = false,
  collapsed = false
}) {
  if (collapsed) return null;

  return (
    <div
      style={size !== undefined ? { width: `${size}px`, flexShrink: 0 } : undefined}
      className={cn(
        "flex flex-col h-full bg-white/90 dark:bg-stone-900/85 border border-stone-200/90 dark:border-stone-800/80 rounded-2xl shadow-sm dark:shadow-md backdrop-blur-md overflow-hidden transition-[width] duration-75",
        size === undefined && "flex-1 min-w-0",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ResizableHandle({
  direction = 'horizontal',
  onDrag,
  onReset,
  className = ''
}) {
  const [isDragging, setIsDragging] = useState(false);
  const startPosRef = useRef(0);

  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
    startPosRef.current = direction === 'horizontal' ? e.clientX : e.clientY;

    const handleMouseMove = (moveEvent) => {
      const currentPos = direction === 'horizontal' ? moveEvent.clientX : moveEvent.clientY;
      const delta = currentPos - startPosRef.current;
      startPosRef.current = currentPos;
      if (onDrag) onDrag(delta);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
  }, [direction, onDrag]);

  return (
    <div
      role="separator"
      tabIndex={0}
      onMouseDown={handleMouseDown}
      onDoubleClick={onReset}
      className={cn(
        "relative group flex items-center justify-center select-none touch-none shrink-0 transition-all",
        direction === 'horizontal'
          ? 'w-2 hover:w-2.5 cursor-col-resize my-auto h-24'
          : 'h-2 hover:h-2.5 cursor-row-resize mx-auto w-24',
        className
      )}
    >
      <div
        className={cn(
          "rounded-full transition-all duration-150 flex items-center justify-center",
          direction === 'horizontal'
            ? 'w-1 group-hover:w-1.5 h-12 group-hover:h-16'
            : 'h-1 group-hover:h-1.5 w-12 group-hover:w-16',
          isDragging
            ? 'bg-amber-500 shadow-sm shadow-amber-500/50 w-1.5'
            : 'bg-stone-300 dark:bg-stone-700/80 group-hover:bg-amber-500/80'
        )}
      />
    </div>
  );
}

// Aliases for compatibility
export const ResizablePaneGroup = ResizablePanelGroup;
export const ResizablePane = ResizablePanel;
