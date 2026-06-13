import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { NAV } from './Sidebar';

export function MobileNav() {
  return (
    <nav className="fixed bottom-4 left-1/2 z-40 flex max-w-[90vw] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-pill border border-line/70 bg-surface-elevated/90 px-2 py-2 shadow-md backdrop-blur-xl no-scrollbar md:hidden">
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 rounded-pill px-3 py-1.5 text-[10px] font-semibold transition-colors',
              isActive ? 'bg-gradient-gold text-ink' : 'text-ink-muted'
            )
          }
        >
          {({ isActive }) => (
            <>
              <n.icon size={20} weight={isActive ? 'fill' : 'regular'} />
              <span className="whitespace-nowrap">{n.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
