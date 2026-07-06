import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Globe, 
  ShieldCheck, 
  Users,
  BarChart3
} from 'lucide-react';
import { cn } from '../lib/utils';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

export const LandingPage = ({ onLoginClick, onRegisterClick }: LandingPageProps) => {
  return (
    <div className="min-h-screen bg-bg-base font-sans selection:bg-accent-green selection:text-white">
      {/* Navigation */}
      <nav className="h-20 bg-white border-b border-border-subtle sticky top-0 z-50 px-4 md:px-8 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="w-8 h-8 md:w-10 md:h-10 bg-primary-green rounded flex items-center justify-center">
            <GraduationCap className="text-white w-5 h-5 md:w-6 md:h-6" />
          </div>
          <span className="text-lg md:text-xl font-extrabold text-text-dark tracking-tighter uppercase transition-all">EduGestão</span>
        </div>
        <div className="flex items-center gap-3 md:gap-6">
          <button 
            onClick={onLoginClick}
            className="text-[11px] md:text-sm font-extrabold text-text-gray hover:text-primary-green transition-colors uppercase tracking-widest"
          >
            Aceder
          </button>
          <button 
            onClick={onRegisterClick}
            className="bg-primary-green text-white px-4 py-2 md:px-6 md:py-2.5 rounded font-bold text-[11px] md:text-sm hover:opacity-90 transition-all shadow-md active:scale-95 uppercase tracking-widest whitespace-nowrap"
          >
            Registar
          </button>
        </div>
      </nav>

      {/* Hero Banner */}
      <section className="relative py-12 md:py-24 lg:py-32 px-6 lg:px-12 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col gap-6 md:gap-8 text-center lg:text-left items-center lg:items-start"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-light-green border border-accent-green rounded text-[10px] md:text-[11px] font-extrabold text-primary-green uppercase tracking-[0.2em] w-fit">
              SaaS Multi-Instituição
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-text-dark leading-[1.1] tracking-tighter">
              Transforme a sua <span className="text-primary-green">Instituição de Ensino</span> com Gestão Inteligente.
            </h1>
            <p className="text-base md:text-lg text-text-gray leading-relaxed max-w-xl">
              Uma plataforma unificada para Universidades, Escolas Médias e Primárias. Controle acadêmico, financeiro e administrativo em um único lugar.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 w-full sm:w-auto">
              <button 
                onClick={onRegisterClick}
                className="bg-accent-green text-white px-8 py-4 rounded-xl font-bold text-base hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 group"
              >
                Começar Agora <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="flex items-center justify-center gap-3 px-6">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200" />
                  ))}
                </div>
                <span className="text-[10px] md:text-xs font-bold text-text-gray uppercase tracking-widest">+50 Instituições Ativas</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="hidden lg:block relative"
          >
            <div className="absolute -inset-4 bg-accent-green/10 rounded-3xl blur-3xl" />
            <div className="relative bg-white border border-border-subtle rounded-2xl shadow-2xl p-4 overflow-hidden">
               <div className="bg-gray-50 rounded-lg p-6 flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                    <div className="w-8 h-8 bg-primary-green rounded-full opacity-20" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="h-24 bg-white border border-border-subtle rounded-lg shadow-sm" />
                    <div className="h-24 bg-white border border-border-subtle rounded-lg shadow-sm" />
                  </div>
                  <div className="h-40 bg-white border border-border-subtle rounded-lg shadow-sm flex items-center justify-center">
                    <BarChart3 className="text-primary-green/20 w-12 h-12" />
                  </div>
               </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-24 bg-bg-base border-y border-border-subtle px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-extrabold text-text-dark mb-4 tracking-tight uppercase">Por que escolher o EduGestão?</h2>
            <div className="w-12 h-1 bg-accent-green mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <BenefitCard 
              icon={Globe} 
              title="Multi-Tenant" 
              desc="Adaptação automática do sistema conforme o nível de ensino (Superior vs Base)." 
            />
            <BenefitCard 
              icon={ShieldCheck} 
              title="Segurança Máxima" 
              desc="Isolamento total de dados entre instituições com criptografia de ponta." 
            />
            <BenefitCard 
              icon={Users} 
              title="Portal do Professor" 
              desc="Ferramentas específicas para pautas, avaliações e relatórios acadêmicos." 
            />
          </div>
        </div>
      </section>

      {/* Registration CTA Section */}
      <section id="cadastro" className="py-16 md:py-24 px-4 md:px-8 lg:px-12 bg-white scroll-mt-20">
        <div className="max-w-4xl mx-auto rounded-2xl md:rounded-3xl overflow-hidden border border-border-subtle shadow-2xl flex flex-col md:flex-row bg-white">
          <div className="md:w-2/5 bg-primary-green p-8 md:p-12 text-white flex flex-col justify-center gap-6">
            <h3 className="text-2xl md:text-3xl font-extrabold leading-tight tracking-tighter">Registe a sua Instituição hoje mesmo.</h3>
            <p className="text-white/70 text-sm leading-relaxed">
              Junte-se às maiores instituições de ensino de Angola. Obtenha acesso imediato a todas as funcionalidades ERP.
            </p>
            <ul className="space-y-4 pt-4">
              <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                <CheckCircle2 className="text-accent-green w-5 h-5 flex-shrink-0" />
                Configuração Imediata
              </li>
              <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                <CheckCircle2 className="text-accent-green w-5 h-5 flex-shrink-0" />
                Domínio Personalizado
              </li>
              <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                <CheckCircle2 className="text-accent-green w-5 h-5 flex-shrink-0" />
                Suporte Técnico Dedicado
              </li>
            </ul>
          </div>
          
          <div className="flex-1 p-8 md:p-12 flex flex-col justify-center items-center text-center gap-6">
             <div className="w-16 h-16 bg-light-green rounded-full flex items-center justify-center">
                <Building2 className="w-8 h-8 text-primary-green" />
             </div>
             <h4 className="text-xl font-bold text-text-dark">Pronto para digitalizar a sua escola?</h4>
             <p className="text-text-gray text-sm">O nosso processo de registo é simples, seguro e leva menos de 5 minutos.</p>
             <button 
               onClick={onRegisterClick}
               className="w-full bg-primary-green text-white py-4 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-md mt-4 active:scale-95 uppercase tracking-widest"
             >
               Iniciar Cadastro Completo
             </button>
             <p className="text-[10px] text-text-gray text-center font-semibold">Registo gratuito para teste por 30 dias.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-bg-base border-t border-border-subtle py-8 md:py-12 px-4 md:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 md:w-10 md:h-10 bg-primary-green/20 rounded-full flex items-center justify-center">
                <Building2 className="w-4 h-4 md:w-5 md:h-5 text-primary-green" />
             </div>
             <span className="font-extrabold text-text-dark tracking-tighter text-sm md:text-base">EDUGestão © 2024</span>
          </div>
          <div className="flex gap-6 md:gap-8 text-[10px] md:text-[11px] font-bold text-text-gray uppercase tracking-widest">
            <a href="#" className="hover:text-primary-green transition-colors">Termos</a>
            <a href="#" className="hover:text-primary-green transition-colors">Privacidade</a>
            <a href="#" className="hover:text-primary-green transition-colors">Suporte</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const BenefitCard = ({ icon: Icon, title, desc }: any) => (
  <div className="flex flex-col gap-5 p-8 bg-white border border-border-subtle rounded-2xl shadow-sm hover:shadow-md transition-shadow">
    <div className="w-12 h-12 bg-light-green rounded-xl flex items-center justify-center">
      <Icon className="text-primary-green w-6 h-6" />
    </div>
    <h3 className="text-lg font-bold text-text-dark tracking-tight">{title}</h3>
    <p className="text-text-gray text-sm leading-relaxed">{desc}</p>
  </div>
);
