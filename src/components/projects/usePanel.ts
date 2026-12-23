import { useId, useState } from 'react';

// A show/hide panel on a project page: the "Read more..." description or the
// "Show me the code" block. The panels collapse with CSS (max-height: 0,
// scaleY(0)), which hides them but leaves their links and buttons in the tab
// order; `inert` takes a closed panel's contents out of the tab order and the
// accessibility tree without changing how it looks or animates. The toggle
// says whether its panel is open, and which panel it controls.
export function usePanel() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const toggle = () => setOpen((v) => !v);
  return {
    open,
    toggle,
    buttonProps: { onClick: toggle, 'aria-expanded': open, 'aria-controls': id },
    panelProps: { id, inert: !open },
  };
}
