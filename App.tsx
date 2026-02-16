
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Package, 
  LayoutDashboard,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Info,
  Layers
} from 'lucide-react';
import { SalesRecord, MonthlySummary, DashboardStats } from './types';
import { parseSalesCSV, formatCurrency } from './utils/csvParser';
import SummaryCard from './components/SummaryCard';

const INITIAL_CSV_DATA = `월,제품,매출액
1월,A상품,10412017
1월,B상품,8732044
1월,C상품,5587769
2월,A상품,11992044
2월,B상품,8213216
2월,C상품,5475449
3월,A상품,11705158
3월,B상품,10335255
3월,C상품,6549831
4월,A상품,14499274
4월,B상품,9438980
4월,C상품,7614114
5월,A상품,15997327
5월,B상품,10602762
5월,C상품,7022737
6월,A상품,15061828
6월,B상품,11587832
6월,C상품,8079808
7월,A상품,16926435
7월,B상품,12332623
7월,C상품,8771939
8월,A상품,16924873
8월,B상품,13111307
8월,C상품,8876244
9월,A상품,19150254
9월,B상품,15316439
9월,C상품,9079769
10월,A상품,20458076
10월,B상품,15582788
10월,C상품,9274758
11월,A상품,21942012
11월,B상품,15048428
11월,C상품,9805730
12월,A상품,24585371
12월,B상품,18495698
12월,C상품,11975744`;

const App: React.FC = () => {
  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>([]);

  useEffect(() => {
    const data = parseSalesCSV(INITIAL_CSV_DATA);
    setSalesRecords(data);
  }, []);

  const monthlySummaries = useMemo((): MonthlySummary[] => {
    const map = new Map<string, MonthlySummary>();
    
    salesRecords.forEach(record => {
      if (!map.has(record.month)) {
        map.set(record.month, {
          month: record.month,
          totalSales: 0,
          products: {}
        });
      }
      const summary = map.get(record.month)!;
      summary.totalSales += record.amount;
      summary.products[record.product] = (summary.products[record.product] || 0) + record.amount;
    });

    return Array.from(map.values()).sort((a, b) => {
      const aVal = parseInt(a.month.replace('월', ''), 10);
      const bVal = parseInt(b.month.replace('월', ''), 10);
      return aVal - bVal;
    });
  }, [salesRecords]);

  const stats = useMemo((): DashboardStats => {
    if (monthlySummaries.length === 0) return {
      totalRevenue: 0,
      avgMonthlyRevenue: 0,
      bestMonth: '-',
      bestMonthRevenue: 0,
      totalProductsCount: 0
    };

    const total = monthlySummaries.reduce((acc, curr) => acc + curr.totalSales, 0);
    const best = [...monthlySummaries].sort((a, b) => b.totalSales - a.totalSales)[0];
    const products = new Set(salesRecords.map(r => r.product));

    return {
      totalRevenue: total,
      avgMonthlyRevenue: total / monthlySummaries.length,
      bestMonth: best.month,
      bestMonthRevenue: best.totalSales,
      totalProductsCount: products.size
    };
  }, [monthlySummaries, salesRecords]);

  const halfYearStats = useMemo(() => {
    if (monthlySummaries.length === 0) return { h1: 0, h2: 0, growth: 0 };
    
    const h1 = monthlySummaries.slice(0, 6).reduce((acc, curr) => acc + curr.totalSales, 0);
    const h2 = monthlySummaries.slice(6, 12).reduce((acc, curr) => acc + curr.totalSales, 0);
    const growth = h1 > 0 ? ((h2 - h1) / h1) * 100 : 0;
    
    return { h1, h2, growth };
  }, [monthlySummaries]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-xl">
          <p className="font-bold text-slate-800 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm text-emerald-600 font-semibold">
              총 매출: {formatCurrency(payload[0].value)}원
            </p>
            <div className="border-t border-slate-100 pt-1 mt-1">
               <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">제품별 비중</p>
               {(Object.entries(monthlySummaries.find(m => m.month === label)!.products) as [string, number][])
                    .sort(([,a], [,b]) => b - a)
                    .map(([name, val]) => (
                      <div key={name} className="flex justify-between gap-4 text-xs text-slate-600">
                        <span>{name}</span>
                        <span className="font-medium">{formatCurrency(val)}원</span>
                      </div>
                    ))
               }
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen pb-12 bg-[#fcfdfc]">
      {/* Header */}
      <header className="bg-white border-b border-emerald-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-2.5 rounded-xl shadow-emerald-200 shadow-lg text-white">
              <LayoutDashboard size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
                월별 매출 트렌드 인사이트 대시보드
              </h1>
              <p className="text-sm text-emerald-600/70 font-medium mt-0.5">
                연간 매출 성장 곡선과 핵심 성과 지표를 한눈에 분석합니다.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-emerald-200 rounded-xl text-sm font-bold text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-sm">
              <Download size={18} />
              데이터 리포트 다운로드
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* Quick Insights Banner */}
        <section className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
          <div className="bg-white p-2 rounded-lg text-emerald-600 shadow-sm">
            <Info size={20} />
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-bold text-emerald-900 mb-1">한눈에 보는 핵심 트렌드</h2>
            <p className="text-emerald-800 text-sm opacity-90 leading-relaxed">
              현재 매출은 연초 대비 꾸준한 <strong>상승 곡선</strong>을 그리며, 특히 {stats.bestMonth}에 역대 최고 실적을 달성했습니다. 
              상반기 대비 하반기 매출은 <strong>{halfYearStats.growth.toFixed(1)}% 성장</strong>하여 강력한 모멘텀을 보여주고 있습니다.
            </p>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SummaryCard 
            title="누적 매출 총액" 
            value={`₩${formatCurrency(stats.totalRevenue)}`} 
            icon={<DollarSign className="text-emerald-600" size={24} />}
            trend="목표 대비 112% 달성"
            colorClass="bg-emerald-50"
          />
          <SummaryCard 
            title="평균 월매출액" 
            value={`₩${formatCurrency(Math.floor(stats.avgMonthlyRevenue))}`} 
            icon={<TrendingUp className="text-teal-600" size={24} />}
            colorClass="bg-teal-50"
          />
          <SummaryCard 
            title="최고 성과 월" 
            value={`${stats.bestMonth} (${formatCurrency(stats.bestMonthRevenue)})`} 
            icon={<Calendar className="text-emerald-600" size={24} />}
            colorClass="bg-emerald-50"
          />
          <SummaryCard 
            title="활성 제품군 수" 
            value={`${stats.totalProductsCount}개 카테고리`} 
            icon={<Package className="text-green-600" size={24} />}
            colorClass="bg-green-50"
          />
        </section>

        {/* Half-yearly Comparison Section */}
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-emerald-100">
           <div className="flex items-center gap-3 mb-6">
              <Layers className="text-emerald-600" size={20} />
              <h3 className="text-lg font-bold text-slate-900">상반기 vs 하반기 실적 비교</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">상반기 (1월-6월)</p>
                 <h4 className="text-2xl font-black text-slate-800">₩{formatCurrency(halfYearStats.h1)}</h4>
                 <div className="mt-4 h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-300" style={{ width: `${(halfYearStats.h1 / (halfYearStats.h1 + halfYearStats.h2)) * 100}%` }} />
                 </div>
                 <p className="mt-2 text-[11px] text-slate-500 font-bold">비중: {((halfYearStats.h1 / (halfYearStats.h1 + halfYearStats.h2)) * 100).toFixed(1)}%</p>
              </div>
              <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10 text-emerald-900">
                    <TrendingUp size={120} />
                 </div>
                 <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">하반기 (7월-12월)</p>
                 <h4 className="text-2xl font-black text-emerald-900">₩{formatCurrency(halfYearStats.h2)}</h4>
                 <div className="mt-4 h-2 w-full bg-emerald-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600" style={{ width: `${(halfYearStats.h2 / (halfYearStats.h1 + halfYearStats.h2)) * 100}%` }} />
                 </div>
                 <p className="mt-2 text-[11px] text-emerald-700 font-bold">비중: {((halfYearStats.h2 / (halfYearStats.h1 + halfYearStats.h2)) * 100).toFixed(1)}%</p>
              </div>
              <div className="flex flex-col justify-center items-center bg-gradient-to-br from-emerald-600 to-teal-700 p-6 rounded-2xl text-white shadow-lg shadow-emerald-100">
                 <p className="text-xs font-bold opacity-80 uppercase tracking-widest mb-2">반기별 성장률</p>
                 <div className="flex items-center gap-2">
                    <ArrowUpRight size={28} strokeWidth={3} />
                    <span className="text-4xl font-black">+{halfYearStats.growth.toFixed(1)}%</span>
                 </div>
                 <p className="mt-3 text-[11px] font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">상반기 대비 실적 향상</p>
              </div>
           </div>
        </section>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Bar Chart with Growth Indicators */}
          <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">연간 매출 성장 트렌드</h3>
                <p className="text-sm text-slate-500 mt-1">월별 매출 총액의 변동 추이 및 전월 대비 증감률</p>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full text-xs font-bold ring-1 ring-emerald-100">
                <ArrowUpRight size={14} />
                지속 성장 중
              </div>
            </div>
            
            <div className="h-[380px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySummaries} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 13, fontWeight: 500 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickFormatter={(val) => `${(val / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0fdf4' }} />
                  <Bar 
                    dataKey="totalSales" 
                    radius={[8, 8, 0, 0]}
                    barSize={44}
                  >
                    {monthlySummaries.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.month === stats.bestMonth ? '#059669' : '#d1fae5'} 
                        className="transition-all duration-300 hover:fill-emerald-500 cursor-pointer"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* MoM Growth Row - Aligned with X-Axis */}
            <div className="mt-8 pt-4 border-t border-slate-50">
              <div className="flex items-center px-[45px] sm:px-[60px]">
                <div className="flex-1 grid grid-cols-12 gap-0 text-center">
                  {monthlySummaries.map((month, idx) => {
                    const prev = idx > 0 ? monthlySummaries[idx - 1].totalSales : null;
                    const growth = prev ? ((month.totalSales - prev) / prev) * 100 : null;
                    
                    return (
                      <div key={month.month} className="flex flex-col items-center">
                        {growth !== null ? (
                          <div className={`flex flex-col items-center gap-0.5 ${growth >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                            {growth >= 0 ? <ArrowUpRight size={12} strokeWidth={3} /> : <ArrowDownRight size={12} strokeWidth={3} />}
                            <span className="text-[10px] font-black">{Math.abs(growth).toFixed(0)}%</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-300 mt-3">-</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-[0.2em] mt-3">전월 대비 증감 현황 (MoM)</p>
            </div>
          </div>

          {/* Growth Rate Analysis List */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
             <h3 className="text-xl font-bold text-slate-900 mb-2">모멘텀 분석</h3>
             <p className="text-sm text-emerald-600/60 mb-8 font-medium uppercase tracking-wider">MOM Performance Metrics</p>
             <div className="space-y-5 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                {monthlySummaries.slice(-5).reverse().map((month, idx, arr) => {
                  const current = month.totalSales;
                  const nextIdx = idx + 1;
                  if (nextIdx >= arr.length) return null;
                  const prev = arr[nextIdx].totalSales;
                  const growth = ((current - prev) / prev) * 100;
                  
                  return (
                    <div key={month.month} className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/30 border border-emerald-50 group hover:border-emerald-200 transition-all">
                       <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${growth >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          <div>
                            <p className="text-sm font-bold text-slate-800">{month.month}</p>
                            <p className="text-[10px] text-emerald-600/50 font-bold uppercase tracking-wider">성장 지표</p>
                          </div>
                       </div>
                       <div className={`text-right ${growth >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          <p className="text-base font-extrabold">{growth >= 0 ? '+' : ''}{growth.toFixed(1)}%</p>
                       </div>
                    </div>
                  );
                })}
             </div>
             <div className="mt-8 pt-6 border-t border-emerald-100 italic">
                <p className="text-xs text-emerald-700/60 leading-relaxed font-medium">
                  데이터 기반 추정에 따르면 다음 분기 역시 <strong>안정적인 수익 구조</strong>를 유지할 것으로 예상됩니다.
                </p>
             </div>
          </div>

        </div>

        {/* Data Table Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
          <div className="p-8 border-b border-emerald-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">월별 실적 상세 명세</h3>
              <p className="text-sm text-emerald-600/70 mt-1 font-medium">각 월의 총 매출액과 최고 기여 제품군을 확인하세요.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg tracking-widest uppercase ring-1 ring-emerald-100">Currency: KRW (₩)</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-emerald-50/20">
                  <th className="px-8 py-5 text-xs font-bold text-emerald-600/60 uppercase tracking-widest">분석 월</th>
                  <th className="px-8 py-5 text-xs font-bold text-emerald-600/60 uppercase tracking-widest text-right">총 매출 실적</th>
                  <th className="px-8 py-5 text-xs font-bold text-emerald-600/60 uppercase tracking-widest">주력 제품 (Top)</th>
                  <th className="px-8 py-5 text-xs font-bold text-emerald-600/60 uppercase tracking-widest text-center">성과 평가</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50/50">
                {monthlySummaries.map((row) => {
                  const sortedProds = (Object.entries(row.products) as [string, number][]).sort(([,a], [,b]) => b - a);
                  const bestProd = sortedProds[0];
                  const isBest = row.month === stats.bestMonth;
                  return (
                    <tr key={row.month} className={`hover:bg-emerald-50/30 transition-all duration-150 ${isBest ? 'bg-emerald-50/40' : ''}`}>
                      <td className="px-8 py-5">
                        <span className="font-extrabold text-slate-800 text-base">{row.month}</span>
                      </td>
                      <td className="px-8 py-5 font-bold text-emerald-700 text-right text-lg font-mono">
                        {formatCurrency(row.totalSales)}원
                      </td>
                      <td className="px-8 py-5">
                        {bestProd && (
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-800">{bestProd[0]}</span>
                              <span className="text-[11px] text-emerald-600 font-medium italic">점유율: {((bestProd[1]/row.totalSales)*100).toFixed(1)}%</span>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-8 py-5 text-center">
                        {isBest ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black bg-emerald-600 text-white shadow-md shadow-emerald-100 uppercase tracking-tighter">
                            Annual Peak
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 uppercase tracking-tighter ring-1 ring-emerald-100">
                            Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pb-12">
        <div className="pt-8 border-t border-emerald-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-emerald-600/50 font-medium italic">
            &copy; 2024 Strategic Sales Dashboard System. 데이터 보안이 유지되고 있습니다.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-xs font-bold text-emerald-600/40 cursor-pointer hover:text-emerald-600 transition-colors uppercase tracking-widest">이용약관</span>
            <span className="text-xs font-bold text-emerald-600/40 cursor-pointer hover:text-emerald-600 transition-colors uppercase tracking-widest">데이터 보안 정책</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
