/**
 * Base card surface - rounded corners, soft shadow, white background.
 * Used as the building block for event cards, dashboard stat cards, forms, etc.
 */
const Card = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`rounded-2xl border border-border bg-white p-6 shadow-soft ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
