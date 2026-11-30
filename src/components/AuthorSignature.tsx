import React, { useState, useEffect } from "react";

export const AuthorSignature: React.FC<{ className?: string }> = ({
  className = "text-slate-500",
}) => {
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFaded(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span
      aria-hidden={faded}
      className={`text-xs italic font-medium transition-opacity duration-[2000ms] ease-in-out select-none ${
        faded ? "opacity-0 pointer-events-none" : "opacity-75"
      } ${className}`}
    >
      by Kağan Tatlıcı
    </span>
  );
};

export default AuthorSignature;
