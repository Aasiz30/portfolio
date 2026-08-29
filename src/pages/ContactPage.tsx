import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Mail, 
  Send, 
  MapPin, 
  Clock, 
  Github, 
  Linkedin, 
  Twitter, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { submitContactMessage } from '../services/api';
import { PageHeader } from '../components/PageHeader';

export const ContactPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const prefilledService = searchParams.get('service') || '';
  const prefilledBudget = searchParams.get('budget') ? `$${searchParams.get('budget')}` : '';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service_type: prefilledService || 'Full-Stack Web App',
    budget_range: prefilledBudget || '$2,500 - $5,000',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Contact & Inquiries | ${settings.name || 'Ashish Shahi Thakuree'}`;
  }, [settings.name]);

  useEffect(() => {
    if (prefilledService) {
      setFormData((prev) => ({ ...prev, service_type: prefilledService }));
    }
    if (prefilledBudget) {
      setFormData((prev) => ({ ...prev, budget_range: prefilledBudget }));
    }
  }, [prefilledService, prefilledBudget]);

  const serviceOptions = [
    'Full-Stack Web App',
    'Custom UI/UX & Frontend',
    'Headless E-Commerce Store',
    'Performance Optimization & Audit',
    'Monthly Engineering Retainer',
    'General Consulting / Other'
  ];

  const budgetOptions = [
    '< $2,500',
    '$2,500 — $5,000',
    '$5,000 — $10,000',
    '$10,000+',
    'Flexible / Undetermined'
  ];

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim()) errs.name = 'Please enter your name.';
    if (!formData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim()) {
      errs.message = 'Please provide a brief project summary or inquiry.';
    } else if (formData.message.trim().length < 15) {
      errs.message = 'Please provide at least 15 characters describing your project.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const res = await submitContactMessage({
        name: formData.name,
        email: formData.email,
        message: formData.message,
        service_type: formData.service_type,
        budget_range: formData.budget_range,
      });

      if (res.success) {
        setIsSuccess(true);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#0066FF', '#ffffff', '#3b82f6']
          });
        } catch (_) {}
      } else {
        setErrorMessage(res.error || 'Failed to submit inquiry. Please try again.');
      }
    } catch (err) {
      setErrorMessage('A network error occurred. Please try again or reach out directly via email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      service_type: 'Full-Stack Web App',
      budget_range: '$2,500 - $5,000',
      message: '',
    });
    setErrors({});
    setIsSuccess(false);
    setErrorMessage(null);
  };

  return (
    <div className="relative pb-24">
      <PageHeader
        badge="Initiate Dialogue"
        title="Let's build your next"
        accentTitle="digital breakthrough."
        subtitle="Have a new project, need senior full-stack guidance, or want to discuss an ongoing contract? Submit a message below or contact directly."
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Contact & Availability Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="p-8 bg-[#111111] border border-white/10 space-y-6">
              <div>
                <div className="flex items-center gap-4 mb-2">
                  <span className="h-[1px] w-8 bg-[#0066FF]" />
                  <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                    Direct Channels
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold uppercase text-white">
                  Coordinates
                </h3>
              </div>

              <div className="space-y-3 text-xs font-mono uppercase tracking-wider">
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-center gap-3.5 p-4 bg-black border border-white/10 text-zinc-300 hover:text-white hover:border-[#0066FF] transition-all group"
                >
                  <Mail className="w-4 h-4 text-[#0066FF]" />
                  <div>
                    <div className="text-[9px] text-zinc-400">Email Address</div>
                    <div className="font-medium text-white normal-case font-sans text-sm">{settings.email}</div>
                  </div>
                </a>

                <div className="flex items-center gap-3.5 p-4 bg-black border border-white/10 text-zinc-300">
                  <MapPin className="w-4 h-4 text-[#0066FF]" />
                  <div>
                    <div className="text-[9px] text-zinc-400">Base Location</div>
                    <div className="font-medium text-white text-xs">{settings.location}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-4 bg-black border border-white/10 text-zinc-300">
                  <Clock className="w-4 h-4 text-[#0066FF]" />
                  <div>
                    <div className="text-[9px] text-zinc-400">Response Window</div>
                    <div className="font-medium text-white text-xs">Within 24 Hours</div>
                  </div>
                </div>
              </div>

              {/* Social Profiles */}
              <div className="border-t border-white/10 pt-6">
                <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-3">
                  Online Profiles
                </div>
                <div className="flex gap-2">
                  <a
                    href={settings.social_github || 'https://github.com'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-all"
                    aria-label="GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                  <a
                    href={settings.social_linkedin || 'https://linkedin.com'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-all"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    href={settings.social_twitter || 'https://twitter.com'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-all"
                    aria-label="Twitter / X"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Live Availability Status */}
            <div className="p-6 bg-[#111111] border border-white/10 space-y-2">
              <div className="text-[10px] font-mono text-[#0066FF] uppercase tracking-widest font-bold">
                ● Status: {settings.availability_status}
              </div>
              <h4 className="text-sm font-display font-bold uppercase text-white">
                Allocating Project Slots
              </h4>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Accepting select contracts to ensure uninterrupted velocity and craft for each engagement.
              </p>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-8 sm:p-10 bg-[#111111] border border-white/10 relative">
              
              {isSuccess ? (
                /* Success Feedback State */
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 space-y-6"
                >
                  <div className="w-16 h-16 bg-blue-500/10 border border-[#0066FF] flex items-center justify-center mx-auto text-[#0066FF]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-display font-bold uppercase text-white">
                      Message Received
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-300 mt-2 max-w-md mx-auto font-light leading-relaxed">
                      Thank you for reaching out, <span className="text-white font-bold">{formData.name}</span>. Your inquiry has been stored in Supabase and routed to {settings.name || 'Ashish'}. You will receive a response within 24 hours.
                    </p>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="bg-[#0066FF] text-white px-8 py-3.5 text-[10px] uppercase tracking-[0.2em] font-mono font-bold hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                      Send Another Message
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Active Contact Form */
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <span className="h-[1px] w-8 bg-[#0066FF]" />
                      <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                        Brief Submission
                      </span>
                    </div>
                    <h3 className="text-xl font-display font-bold uppercase text-white">
                      Project Inquiry Form
                    </h3>
                  </div>

                  {errorMessage && (
                    <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Name & Email Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                        Your Name <span className="text-[#0066FF]">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => {
                          setFormData({ ...formData, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: '' });
                        }}
                        placeholder="e.g. Alex Morgan"
                        className={`w-full px-4 py-3 bg-black border text-xs text-white placeholder:text-zinc-600 focus:outline-hidden transition-colors font-mono ${
                          errors.name ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-[#0066FF]'
                        }`}
                      />
                      {errors.name && (
                        <p className="text-[10px] font-mono text-red-400 mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                        Email Address <span className="text-[#0066FF]">*</span>
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        placeholder="alex@company.com"
                        className={`w-full px-4 py-3 bg-black border text-xs text-white placeholder:text-zinc-600 focus:outline-hidden transition-colors font-mono ${
                          errors.email ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-[#0066FF]'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-[10px] font-mono text-red-400 mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Service Interested In */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                      Service Category
                    </label>
                    <select
                      value={formData.service_type}
                      onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#0066FF] font-mono uppercase transition-colors"
                    >
                      {serviceOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-black text-white">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Budget Tier */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                      Target Investment Budget (USD)
                    </label>
                    <select
                      value={formData.budget_range}
                      onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#0066FF] font-mono uppercase transition-colors"
                    >
                      {budgetOptions.map((opt) => (
                        <option key={opt} value={opt} className="bg-black text-white">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                      Project Overview & Scope <span className="text-[#0066FF]">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: '' });
                      }}
                      placeholder="Describe your vision, target timeline, technical requirements, or existing design assets..."
                      className={`w-full px-4 py-3 bg-black border text-xs text-white placeholder:text-zinc-600 focus:outline-hidden transition-colors resize-none font-mono ${
                        errors.message ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-[#0066FF]'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-[10px] font-mono text-red-400 mt-1">{errors.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 px-6 text-[11px] font-mono font-bold uppercase tracking-[0.2em] bg-[#0066FF] text-white hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-500/20"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Transmitting Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Transmit Project Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

