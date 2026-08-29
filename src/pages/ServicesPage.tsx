import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, 
  Palette, 
  ShoppingBag, 
  Zap, 
  ShieldCheck, 
  Check, 
  ArrowRight, 
  Clock, 
  Sparkles, 
  ChevronDown, 
  Compass, 
  Workflow, 
  Cpu, 
  Rocket
} from 'lucide-react';
import { Service } from '../types';
import { getServices } from '../services/api';
import { PageHeader } from '../components/PageHeader';
import { ProjectCostEstimator } from '../components/ProjectCostEstimator';
import { FAQ_ITEMS } from '../data/mockData';
import { Link } from 'react-router-dom';

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    document.title = `Services & Offerings | Ashish Shahi Thakuree`;
    
    async function loadServicesData() {
      try {
        const data = await getServices();
        setServices(data);
      } catch (err) {
        console.error('Failed to load services:', err);
      } finally {
        setLoading(false);
      }
    }
    loadServicesData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_services_v1') {
        getServices().then(setServices);
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Layers': return <Layers className="w-5 h-5 text-[#0066FF]" />;
      case 'Palette': return <Palette className="w-5 h-5 text-[#0066FF]" />;
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5 text-[#0066FF]" />;
      case 'Zap': return <Zap className="w-5 h-5 text-[#0066FF]" />;
      case 'ShieldCheck': return <ShieldCheck className="w-5 h-5 text-[#0066FF]" />;
      default: return <Sparkles className="w-5 h-5 text-[#0066FF]" />;
    }
  };

  const processSteps = [
    {
      num: "01",
      title: "Discovery & Blueprint",
      desc: "Deep-dive inquiry into your business goals, target personas, constraints, and architecture. We map out full user journeys and technical specifications before writing code."
    },
    {
      num: "02",
      title: "Design & System Prototyping",
      desc: "Creating high-fidelity wireframes, interactive prototypes, and database entity schemas with scalable TypeScript frameworks and Tailwind CSS design tokens."
    },
    {
      num: "03",
      title: "Agile Development Sprints",
      desc: "Clean, component-driven engineering with React, Node, and Supabase. Regular milestone demos on live staging environments so you can test features as they build."
    },
    {
      num: "04",
      title: "Optimization & Launch",
      desc: "Exhaustive cross-browser testing, Core Web Vitals performance tuning (95+ Lighthouse score), SEO metadata injection, and zero-downtime deployment."
    }
  ];

  return (
    <div className="relative pb-24">
      <PageHeader
        badge="Engineering Services"
        title="High-impact web solutions,"
        accentTitle="tailored to your scale."
        subtitle="Transparent pricing, predictable milestone delivery, and world-class craft across full-stack applications, luxury UI/UX, and headless e-commerce."
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-24">
        
        {/* 1. SERVICES TIERS */}
        <section className="space-y-10">
          <div className="flex items-center gap-4 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Engagement Tiers
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-96 bg-[#111111] border border-white/10 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <div
                  key={service.id}
                  className={`relative p-8 flex flex-col justify-between transition-all bg-[#111111] border ${
                    service.popular
                      ? 'border-[#0066FF] shadow-xl shadow-blue-500/10'
                      : 'border-white/10 hover:border-[#0066FF]'
                  }`}
                >
                  {service.popular && (
                    <div className="absolute top-0 right-0 px-3 py-1 bg-[#0066FF] text-white text-[9px] font-mono font-bold uppercase tracking-widest">
                      Featured
                    </div>
                  )}

                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="p-3 bg-zinc-900 border border-white/10">
                        {getServiceIcon(service.icon)}
                      </div>

                      <div className="text-right">
                        <div className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">
                          Starting At
                        </div>
                        <div className="text-2xl font-display font-black text-white">
                          ${service.starting_price.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <h3 className="text-xl font-display font-bold uppercase text-white mb-2 tracking-tight">
                      {service.title}
                    </h3>

                    <p className="text-xs text-zinc-400 font-light leading-relaxed mb-6">
                      {service.description}
                    </p>

                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#0066FF] mb-6 bg-blue-500/10 py-1.5 px-3 border border-blue-500/20">
                      <Clock className="w-3 h-3" />
                      <span>Timeline: {service.timeline_estimate}</span>
                    </div>

                    {/* Deliverables Checklist */}
                    <div className="space-y-2 border-t border-white/10 pt-5 mb-8">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                        Included Deliverables:
                      </div>
                      {service.deliverables.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-zinc-300 font-light">
                          <Check className="w-3.5 h-3.5 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Link */}
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.title)}`}
                    className={`w-full py-3.5 px-4 text-[10px] font-mono font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all ${
                      service.popular
                        ? 'bg-[#0066FF] hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-white/[0.04] hover:bg-[#0066FF] text-zinc-200 hover:text-white border border-white/10 hover:border-[#0066FF]'
                    }`}
                  >
                    <span>Request This Service</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. COST ESTIMATOR */}
        <section>
          <ProjectCostEstimator />
        </section>

        {/* 3. STEP-BY-STEP WORKFLOW */}
        <section className="border-t border-white/10 pt-16">
          <div className="mb-14 max-w-2xl">
            <div className="flex items-center gap-4 mb-3">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Workflow
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              The 4-Step Engineering Protocol
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step) => (
              <div
                key={step.num}
                className="p-7 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-3">
                    STEP // {step.num}
                  </div>
                  <h3 className="text-lg font-display font-bold uppercase text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-zinc-400 font-light leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. FREQUENTLY ASKED QUESTIONS */}
        <section className="border-t border-white/10 pt-16">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-4 mb-3">
                <span className="h-[1px] w-8 bg-[#0066FF]" />
                <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                  Inquiries
                </span>
                <span className="h-[1px] w-8 bg-[#0066FF]" />
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="bg-[#111111] border border-white/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full p-6 text-left flex items-center justify-between gap-4 focus:outline-hidden cursor-pointer"
                    >
                      <span className="text-sm uppercase font-bold text-white tracking-wide">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0066FF] shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="px-6 pb-6 text-xs text-zinc-400 font-light leading-relaxed border-t border-white/10 pt-4">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
