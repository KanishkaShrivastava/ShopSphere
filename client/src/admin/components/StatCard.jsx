function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="text-2xl font-bold mt-2">{value}</h2>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}

export default StatCard;
