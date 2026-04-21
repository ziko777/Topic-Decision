/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  ArrowUpRight, 
  Calendar, 
  TrendingUp, 
  Layers, 
  Search,
  LayoutGrid,
  CheckCircle2,
  Sparkles,
  User,
  Settings
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { ViewType, Topic, TimelineEvent, TrendData } from './types.ts';

// Mock Data
const HOT_TOPICS: Topic[] = [
  { 
    id: '1', 
    title: '4月LPR报价维持不变 货币政策稳健信号释放', 
    score: 85,
    fullTitle: '4月LPR报价维持不变，释放货币政策稳健信号',
    introduction: '在最新一期贷款市场报价利率（LPR）中，1年期和5年期以上品种均维持不变，符合市场普遍预期。这一操作延续了近期货币政策的稳健基调，反映出在内外经济环境复杂多变的背景下，央行注重保持流动性合理充裕，同时避免过度刺激，为经济转型升级营造适宜的金融环境。',
    sections: [
      {
        title: '政策定力凸显',
        content: 'LPR的持平体现了货币政策的连续性和稳定性。当前，国内经济复苏基础逐步巩固，但部分领域仍面临需求不足等挑战。央行通过维持利率水平稳定，既支持实体融资成本保持在合理区间，又为后续政策预留空间，凸显出精准调控的定力。'
      },
      {
        title: '结构性工具发力',
        content: '在总量政策保持稳健的同时，央行近期更多通过结构性工具定向支持重点领域，如科技创新、绿色发展和普惠金融。这种“有取有舍”的导向，有助于优化信贷结构，推动新旧动能转换，与高质量发展要求相契合。'
      },
      {
        title: '市场预期平稳',
        content: '金融机构对LPR不变的预期较为充分。一方面，4月中期借贷便利（MLF）利率未调整已传递政策信号；另一方面，银行净息差压力仍存，短期内降低LPR的动力不足。市场普遍认为，未来货币政策或继续通过降准、再贷款等工具补充流动性，利率调整将更多依赖经济基本面变化。'
      }
    ],
    conclusion: '此次LPR按兵不动，进一步强化了货币政策“稳字当头”的基调。在稳增长、防风险和促改革的多重目标下，灵活适度的政策取向有望持续，为经济平稳运行提供有力支撑。'
  },
  { id: '2', title: '人形机器人“闪电”夺冠 半马 50分26秒创纪录', score: 78 },
  { id: '3', title: '华为Pura系列AI眼镜发布 乾崑技术大会前瞻', score: 92 },
  { id: '4', title: '东部战区舰艇编队太平洋演训 检验远海战力', score: 88 },
  { id: '5', title: '美国启动万亿关税退款 迎资金回流潮', score: 76 },
  { id: '6', title: '低空经济先行示范区获批 飞行汽车订单爆发', score: 95 },
  { id: '7', title: '全球半导体产能向成熟制程回流 供应链重组', score: 82 },
];

const TIMELINE: TimelineEvent[] = [
  { date: '2025-05-20', content: '全国银行间同业拆借中心公布LPR报价，1年期LPR下调至3.0%、5年期以上下调至3.9%' },
  { date: '2025-06-20', content: '6月LPR报价维持不变，释放货币政策保持连续性稳定性信号，市场预期进入平台期' },
  { date: '2026-04-10', content: '央行一季度金融数据发布，信贷增速稳定，存款准备金率仍有下调空间' },
  { date: '2026-04-20', content: '4月LPR报价出炉，连续11个月“按兵不动”，货币政策进入观察期' },
];

const TREND_DATA: TrendData[] = [
  { date: '04-13', value1: 150, value2: 50, value3: 30 },
  { date: '04-14', value1: 310, value2: 80, value3: 20 },
  { date: '04-15', value1: 250, value2: 70, value3: 40 },
  { date: '04-16', value1: 460, value2: 90, value3: 50 },
  { date: '04-17', value1: 380, value2: 240, value3: 60 },
  { date: '04-18', value1: 150, value2: 120, value3: 40 },
  { date: '04-19', value1: 280, value2: 110, value3: 50 },
  { date: '04-20', value1: 580, value2: 230, value3: 90 },
];

export default function App() {
  const [view, setView] = useState<ViewType>('detail');
  const [query, setQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTopic, setActiveTopic] = useState(HOT_TOPICS[0]);
  const [shuffleTrigger, setShuffleTrigger] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = {
    detail: useRef<HTMLElement>(null),
    timeline: useRef<HTMLElement>(null),
    trend: useRef<HTMLElement>(null),
  };

  const scrollToSection = (id: ViewType) => {
    const el = sectionRefs[id as keyof typeof sectionRefs].current;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setView(id);
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const observerOptions = {
      root: container,
      threshold: 0.3,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setView(entry.target.getAttribute('data-section') as ViewType);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    Object.values(sectionRefs).forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, [scrollContainerRef, activeTopic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setView('detail');
    }, 1000);
  };

  const handleShuffle = () => {
    setShuffleTrigger(prev => prev + 1);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC]">
      {/* Sidebar - Left Navigation Rail */}
      <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col z-50">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100 flex-shrink-0">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <LayoutGrid size={18} />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800">选题决策</span>
        </div>
        
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <nav className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-blue-50 text-blue-700 rounded-xl font-bold transition-all">
              <TrendingUp size={18} />
              <span>智能决策</span>
            </button>
          </nav>

          {/* Hot Topics Ranking List (Left) */}
          <div>
            <div className="flex items-center justify-between px-3 mb-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">热门选题分析</p>
              <button 
                onClick={handleShuffle}
                className="text-[10px] font-bold text-blue-500 hover:text-blue-700 transition-colors uppercase tracking-tight"
              >
                换一批
              </button>
            </div>
            <div className="space-y-1.5">
              {[...HOT_TOPICS].sort((a,b) => (a.id === activeTopic.id ? -1 : 0)).map((topic, i) => (
                <button 
                  key={topic.id + shuffleTrigger} 
                  onClick={() => { setActiveTopic(topic); setView('detail'); }}
                  className={`w-full text-left px-3 py-3 rounded-xl transition-all font-medium flex items-center justify-between group ${
                    activeTopic.id === topic.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 ring-1 ring-blue-600' 
                    : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-5 h-5 flex items-center justify-center rounded-lg text-[10px] font-black flex-shrink-0 transition-colors ${
                      activeTopic.id === topic.id 
                      ? 'bg-white/20 text-white' 
                      : i < 3 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {i + 1}
                    </span>
                    <span className="truncate text-[12px] font-bold tracking-tight">{topic.title}</span>
                  </div>
                  <div className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-black tabular-nums transition-colors ${
                    activeTopic.id === topic.id 
                    ? 'bg-white/20 text-white' 
                    : 'bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500'
                  }`}>
                    {topic.score}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 mt-auto flex items-center justify-center">
          <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] italic">TrendAI v2.0</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40 flex-shrink-0">
          <div className="flex items-center gap-6">
            <h2 className="text-base font-bold text-slate-800">分析工作台</h2>
            <div className="h-4 w-[1px] bg-slate-200" />
            <div className="flex gap-4 h-16">
              {[
                { id: 'detail', label: '深度分析' },
                { id: 'timeline', label: '事件脉络' },
                { id: 'trend', label: '趋势分析' }
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => scrollToSection(tab.id as ViewType)}
                  className={`text-sm font-bold transition-all relative px-2 flex items-center h-full border-b-2 ${view === tab.id ? 'text-blue-600 border-blue-600' : 'text-slate-400 hover:text-slate-600 border-transparent'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth pb-32">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-4">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex-1 space-y-4"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>选题分析</span>
                <div className="w-1 h-1 rounded-full bg-slate-300" />
                <span className="text-slate-600 font-bold">{activeTopic.title}</span>
              </div>
              <h1 className="text-4xl font-black text-slate-900 leading-tight tracking-tighter max-w-4xl">
                {activeTopic.title}
              </h1>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-6 bg-white p-4 pr-10 rounded-[32px] border border-slate-100 shadow-sm flex-shrink-0"
            >
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="5" fill="transparent" className="text-slate-50" />
                  <circle 
                    cx="32" cy="32" r="28" 
                    stroke="currentColor" 
                    strokeWidth="5" 
                    fill="transparent" 
                    strokeDasharray="176"
                    strokeDashoffset={176 - (activeTopic.score / 100) * 176}
                    strokeLinecap="round"
                    className="text-blue-600 transition-all duration-1000" 
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-black text-slate-800">{activeTopic.score}</span>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2 text-nowrap">AI 综合估值评分</p>
                <div className="flex items-center gap-1.5 text-blue-600 font-black text-xs italic uppercase tracking-tighter">
                   <Sparkles size={14} className="animate-pulse" />
                   <span>High Potential</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bento Dashbord Grid */}
          <div className="grid grid-cols-12 gap-8 items-start">
            {/* Top Row: Depth Analysis & Related Topics */}
            <div className="col-span-12 lg:col-span-9.5 xl:col-span-9 space-y-8">
              {/* Primary Analysis Module */}
              <motion.section 
                ref={sectionRefs.detail}
                data-section="detail"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[32px] p-10 shadow-sm border border-slate-100 min-h-[500px]"
              >
                <div className="space-y-8">
                  {/* Main Structured Content */}
                  <div className="prose prose-slate max-w-none space-y-8 px-2">
                    <div className="space-y-6">
                      <h4 className="text-xl font-black text-slate-900 tracking-tight">
                        {activeTopic.fullTitle || activeTopic.title}
                      </h4>
                      <p className="text-[15px] text-slate-600 leading-relaxed font-medium">
                        {activeTopic.introduction || '在当前快速变化的宏观环境下，该选题呈现出显著的趋势性特征。通过大数据模型深入挖掘其实时动能与潜在影响力，我们发现其在行业生态位中扮演着愈发关键的角色。'}
                      </p>
                    </div>

                    <div className="space-y-8 pt-4">
                      {activeTopic.sections?.map((section, idx) => (
                        <div key={idx} className="space-y-4">
                          <h5 className="text-lg font-black text-slate-800 flex items-center gap-3">
                            <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                            {section.title}
                          </h5>
                          <p className="text-[15px] text-slate-600 leading-loose">
                            {section.content}
                          </p>
                        </div>
                      )) || (
                        <>
                          <div className="space-y-4">
                            <h5 className="text-lg font-black text-slate-800 flex items-center gap-3">
                              <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                              舆情叙事共鸣
                            </h5>
                            <p className="text-[15px] text-slate-600 leading-loose">
                              公众关注点已由“科普”转向“效能”。核心交互聚焦于 #性能边界 与 #成本曲线。建议通过真实场景对比增强说服力，构建高可靠性的内容背书。
                            </p>
                          </div>
                          <div className="space-y-4">
                            <h5 className="text-lg font-black text-slate-800 flex items-center gap-3">
                              <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                              长效价值锚点
                            </h5>
                            <p className="text-[15px] text-slate-600 leading-loose">
                              模型预测该选题具备极强的生命力（LTM &gt; 180d）。未来 3 个月内将产生多个次生热点。建议开启“系列化”专题追踪，建立长效品牌联想。
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="pt-6 border-t border-slate-100">
                      <p className="text-[15px] text-slate-600 leading-relaxed font-medium">
                        {activeTopic.conclusion || '综上所述，该选题不仅具备短期的爆破潜力，更蕴含深远的结构性机会。建议相关团队保持多维度的动态跟踪，以确保在关键时间节点实现价值的最大化释放。'}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.section>

              {/* Second Row: Trend Analysis & Event Timeline (Side-by-Side) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Trend Analysis Tile */}
                <motion.section 
                  ref={sectionRefs.trend}
                  data-section="trend"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 flex flex-col h-[520px]"
                >
                  <div className="flex items-center justify-between mb-10 px-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 shadow-sm"><TrendingUp size={20} /></div>
                      <h3 className="text-xl font-black text-slate-800 tracking-tight">趋势分析</h3>
                    </div>
                    <div className="flex bg-slate-50 p-1 rounded-xl">
                      <button className="px-3 py-1 text-[10px] font-bold bg-white text-blue-600 shadow-sm rounded-lg uppercase">Real-time</button>
                    </div>
                  </div>
                  <div className="flex-1 w-full -ml-4 pr-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={TREND_DATA}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} dy={15} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                        <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', padding: '16px' }} />
                        <Area type="monotone" dataKey="value1" name="声量指数" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorVal)" activeDot={{ r: 8, strokeWidth: 4, stroke: '#fff' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </motion.section>

                {/* Event Timeline Tile */}
                <motion.section 
                  ref={sectionRefs.timeline}
                  data-section="timeline"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 flex flex-col h-[520px]"
                >
                  <div className="flex items-center gap-3 mb-10 px-2">
                     <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600 shadow-sm"><Calendar size={20} /></div>
                     <h3 className="text-xl font-black text-slate-800 tracking-tight">事件脉络</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto px-4 custom-scrollbar">
                    <div className="relative pl-8 space-y-12 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-50">
                      {TIMELINE.map((event, i) => (
                        <div key={i} className="relative group">
                          <div className="absolute -left-9 top-1.5 w-6 h-6 rounded-full bg-white border-2 border-slate-100 flex items-center justify-center group-hover:border-blue-500 transition-all duration-300">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-blue-500 transition-colors" />
                          </div>
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">{event.date}</p>
                            <p className="text-slate-700 font-bold leading-relaxed text-sm group-hover:text-slate-900 transition-colors">{event.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.section>
              </div>
            </div>

            {/* Right Side: Related Topics Recommendations */}
            <aside className="hidden lg:block lg:col-span-2.5 xl:col-span-3 space-y-6 sticky top-24">
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 min-h-screen">
                <h4 className="text-xs font-black text-slate-400 flex items-center gap-3 mb-8 uppercase tracking-[0.2em]">
                  <Layers size={16} className="text-blue-600" />
                  相关选题推荐
                </h4>
                <div className="space-y-4">
                  {HOT_TOPICS.filter(t => t.id !== activeTopic.id).map((topic) => (
                    <button 
                      key={topic.id}
                      onClick={() => { setActiveTopic(topic); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="w-full group p-6 rounded-[24px] text-left transition-all border border-slate-50 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-xl hover:shadow-blue-900/5 active:scale-95"
                    >
                      <div className="space-y-3">
                        <p className="text-[13px] font-black text-slate-700 leading-normal group-hover:text-blue-700 transition-colors line-clamp-2">
                          {topic.title}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{topic.score} pts</span>
                          <div className="w-6 h-6 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-300 group-hover:text-blue-500 group-hover:border-blue-200 transition-all">
                            <ArrowUpRight size={12} />
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Floating Input Dock */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-5xl px-8 pointer-events-none z-[60]">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="relative pointer-events-auto"
          >
            {/* Multi-layered Glass Shadow & Glow */}
            <div className="absolute inset-0 bg-blue-500/10 blur-[60px] rounded-full scale-90 translate-y-8" />
            <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl rounded-[44px] -m-3 border border-white/60 shadow-[0_20px_80px_-15px_rgba(0,0,0,0.1)]" />
            
            <div className="relative overflow-hidden rounded-[36px] bg-white border border-slate-200/50 p-2.5 shadow-xl transition-all duration-500 focus-within:border-blue-400/50 focus-within:ring-4 focus-within:ring-blue-100/30 focus-within:shadow-[0_20px_60px_-20px_rgba(37,99,235,0.25)]">
              <form onSubmit={handleSubmit} className="flex items-center gap-6 px-8 bg-slate-50/40 rounded-[28px] border border-slate-100/50">
                <div className="relative group">
                  <div className="absolute -inset-2 bg-blue-100 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
                  <div className="relative text-blue-600 shrink-0 transform group-hover:scale-110 transition-transform">
                    <Sparkles size={24} className="drop-shadow-[0_0_10px_rgba(37,99,235,0.4)]" />
                  </div>
                </div>
                
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="在此输入新的选题关键词或分析指令，由 TrendAI 为您智能捕捉核心..."
                  className="flex-1 bg-transparent border-none focus:ring-0 py-7 text-lg font-bold text-slate-800 placeholder:text-slate-300 tracking-tight outline-none focus:outline-none"
                />
                
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={!query.trim() || isSubmitting}
                    className={`group relative flex items-center gap-3 px-10 py-4 rounded-[20px] text-sm font-black tracking-widest transition-all duration-300 ${
                      query.trim() 
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_10px_20px_-10px_rgba(37,99,235,0.5)] hover:shadow-[0_15px_30px_-10px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-95 active:translate-y-0' 
                        : 'bg-slate-100 text-slate-300'
                    }`}
                  >
                    <span>{isSubmitting ? '分析中' : '发送指令'}</span>
                    <motion.div
                      animate={isSubmitting ? { rotate: 360 } : {}}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Send size={16} className={`${query.trim() ? 'group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform' : ''}`} />
                    </motion.div>
                    
                    {/* Gloss Reflection Overlay */}
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-inherit pointer-events-none" />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
