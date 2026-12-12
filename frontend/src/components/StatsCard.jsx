const StatsCard = ({cardName, children}) => {
  return (
    <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4">
      <p className="text-slate-400 text-sm">{cardName}</p>
      <p className="text-3xl font-bold text-white mt-1">{children}</p>
    </div>
  );
};

export default StatsCard;
