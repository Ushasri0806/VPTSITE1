import React, { useState } from "react";

interface VpaEntranceGateProps {
  className?: string;
  mode?: "full" | "emblem" | "compact";
}

export const VpaEntranceGate: React.FC<VpaEntranceGateProps> = ({
  className = "",
  mode = "full",
}) => {
  const imageUrl = "https://vpt.shipping.gov.in/assets/images/new-img/vpa-logonew.jpg";
  const [error, setError] = useState(false);

  if (mode === "emblem") {
    return (
      <div className={`relative rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 bg-white flex items-center justify-center ${className}`}>
        {error ? (
          <div className="w-full h-full bg-blue-700 flex items-center justify-center text-white font-extrabold text-lg">
            V
          </div>
        ) : (
          <img
            src={imageUrl}
            alt="VPA Emblem"
            className="w-full h-full object-contain p-1"
            referrerPolicy="no-referrer"
            onError={() => setError(true)}
          />
        )}
      </div>
    );
  }

  if (mode === "compact") {
    return (
      <div className={`relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white ${className}`}>
        {error ? (
          <div className="h-full bg-blue-700 flex items-center justify-center text-white font-bold text-sm px-2">
            VPA
          </div>
        ) : (
          <img
            src={imageUrl}
            alt="VPA Welcome Gate"
            className="w-full h-10 object-contain p-1"
            referrerPolicy="no-referrer"
            onError={() => setError(true)}
          />
        )}
      </div>
    );
  }

  // Default: Full image view for login panel
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {error ? (
        <div className="w-full h-40 bg-gradient-to-br from-blue-700 to-indigo-900 flex flex-col items-center justify-center text-white p-4">
          <span className="text-4xl font-black tracking-widest">VPA</span>
          <span className="text-xs uppercase tracking-wider mt-1 opacity-85">Visakhapatnam Port Authority</span>
        </div>
      ) : (
        <div className="relative w-full h-32 md:h-40 flex items-center justify-center bg-white p-4">
          <img
            src={imageUrl}
            alt="Visakhapatnam Port Authority Logo"
            className="max-w-full max-h-full object-contain"
            referrerPolicy="no-referrer"
            onError={() => setError(true)}
          />
        </div>
      )}
    </div>
  );
};
