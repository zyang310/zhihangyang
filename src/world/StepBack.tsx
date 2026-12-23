/** Clicking around a place steps back out of it. This does the same for the keyboard, and only shows up for it. */
export const StepBack = ({ to, onClick }: { to: string; onClick(): void }) => (
  <button type="button" className="step-back" onClick={onClick}>
    {to}
  </button>
);
