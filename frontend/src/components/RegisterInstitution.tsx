import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  User, 
  Shield, 
  GraduationCap, 
  Settings, 
  CreditCard, 
  Calendar as CalendarIcon,
  Upload,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';

interface RegisterInstitutionProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const RegisterInstitution = ({ onBack, onSuccess }: RegisterInstitutionProps) => {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const totalSteps = 6;

  const [formData, setFormData] = useState({
    nome: '',
    sigla: '',
    tipo: 'Escola Primária',
    natureza: 'Privada',
    nif: '',
    fundacao: '',
    provincia: '',
    municipio: '',
    bairro: '',
    rua: '',
    numero: '',
    telPrincipal: '',
    telAlt: '',
    emailInst: '',
    website: '',
    nomeDiretor: '',
    biDiretor: '',
    telDiretor: '',
    emailDiretor: '',
    alvara: '',
    emissao: '',
    validade: '',
    entidade: '',
    niveis: [] as string[],
    cursos: '',
    propina: '',
    multa: '',
    diaLimite: '',
    inicioAulas: '',
    fimAulas: '',
    divisao: 'Trimestres',
    password: '',
    termsAccepted: false
  });

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validateStep = (currentStep: number) => {
    switch (currentStep) {
      case 1:
        if (!formData.nome.trim()) return "O nome da instituição é obrigatório.";
        if (!formData.nif.trim()) return "O NIF é obrigatório.";
        if (!/^\d{9}$/.test(formData.nif)) return "O NIF deve conter exatamente 9 algarismos numéricos.";
        break;
      case 2:
        if (!formData.telPrincipal.trim()) return "O telefone principal é obrigatório.";
        if (!formData.emailInst.trim()) return "O email institucional é obrigatório.";
        if (!/\S+@\S+\.\S+/.test(formData.emailInst)) return "Formato de email institucional inválido.";
        break;
      case 3:
        if (!formData.nomeDiretor.trim()) return "O nome do diretor é obrigatório.";
        if (!formData.biDiretor.trim()) return "O número do B.I. é obrigatório.";
        if (!formData.emailDiretor.trim()) return "O email do diretor é obrigatório.";
        break;
      case 4:
        // Optional validation: check if at least one level is selected
        break;
      case 6:
        if (!formData.password.trim()) return "A senha mestra é obrigatória.";
        if (formData.password.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
        if (!formData.termsAccepted) return "Deve aceitar os termos de responsabilidade.";
        break;
    }
    return null;
  };

  const nextStep = () => {
    const errorMsg = validateStep(step);
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setStep(s => Math.min(s + 1, totalSteps));
  };

  const prevStep = () => {
    setError(null);
    setStep(s => Math.max(s - 1, 1));
  };

  const steps = [
    { id: 1, title: 'Dados Gerais', icon: Building2 },
    { id: 2, title: 'Localização & Contactos', icon: MapPin },
    { id: 3, title: 'Responsável & Admin', icon: User },
    { id: 4, title: 'Estrutura Académica', icon: GraduationCap },
    { id: 5, title: 'Financeiro & Calendário', icon: CreditCard },
    { id: 6, title: 'Configurações & Logo', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-primary-green flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-48 -mt-48 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-green/10 rounded-full -ml-48 -mb-48 blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[700px]"
      >
        {/* Sidebar Progress */}
        <div className="w-full md:w-72 bg-gray-50 border-r p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-primary-green rounded flex items-center justify-center">
                <GraduationCap className="text-white w-6 h-6" />
              </div>
              <span className="font-extrabold text-xl tracking-tighter uppercase text-primary-green">EDUGESTÃO</span>
            </div>

            <div className="space-y-4">
              {steps.map((s) => (
                <div 
                  key={s.id} 
                  className={cn(
                    "flex items-center gap-4 transition-all duration-300",
                    step === s.id ? "scale-105" : "opacity-50"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs",
                    step >= s.id ? "bg-primary-green text-white" : "bg-gray-200 text-gray-500"
                  )}>
                    {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                  </div>
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-widest",
                    step === s.id ? "text-primary-green" : "text-text-gray"
                  )}>
                    {s.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-text-gray hover:text-primary-green transition-colors font-bold text-xs uppercase tracking-widest mt-8"
          >
            <ArrowLeft className="w-4 h-4" /> Cancelar Cadastro
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 p-8 md:p-12 relative flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {error && (
                <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded text-red-700 text-xs font-bold flex items-center gap-2 animate-bounce">
                  <X className="w-4 h-4" /> {error}
                </div>
              )}

              {step === 1 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">1. Dados Gerais da Instituição</h2>
                    <p className="text-text-gray text-sm">Informações básicas para identificação oficial.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field 
                      label="Nome da Instituição" 
                      placeholder="Ex: Instituto Médio de Tecnologia" 
                      required 
                      value={formData.nome}
                      onChange={(e: any) => updateField('nome', e.target.value)}
                    />
                    <Field 
                      label="Sigla (Opcional)" 
                      placeholder="Ex: IMT"
                      value={formData.sigla}
                      onChange={(e: any) => updateField('sigla', e.target.value)}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-extrabold text-text-gray uppercase tracking-widest">Natureza</label>
                      <select 
                        value={formData.natureza}
                        onChange={(e) => updateField('natureza', e.target.value)}
                        className="w-full px-4 py-3 bg-gray-50 border border-border-subtle rounded-lg text-sm outline-none focus:border-accent-green transition-all"
                      >
                        <option>Privada</option>
                        <option>Pública</option>
                        <option>Público-Privada</option>
                      </select>
                    </div>
                    <Field 
                      label="NIF (Identificação Fiscal)" 
                      placeholder="Ex: 500012345" 
                      required 
                      value={formData.nif}
                      onChange={(e: any) => updateField('nif', e.target.value)}
                      maxLength={9}
                    />
                    <Field 
                      label="Ano de Fundação" 
                      placeholder="Ex: 2005" 
                      type="number"
                      value={formData.fundacao}
                      onChange={(e: any) => updateField('fundacao', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">2. Localização & Contactos</h2>
                    <p className="text-text-gray text-sm">Onde a vossa sede está localizada e como contactar.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field label="País" defaultValue="Angola" disabled />
                    <Field 
                      label="Província" 
                      placeholder="Ex: Luanda"
                      value={formData.provincia}
                      onChange={(e: any) => updateField('provincia', e.target.value)}
                    />
                    <Field 
                      label="Município" 
                      placeholder="Ex: Belas"
                      value={formData.municipio}
                      onChange={(e: any) => updateField('municipio', e.target.value)}
                    />
                    <Field 
                      label="Bairro" 
                      placeholder="Ex: Talatona" 
                      value={formData.bairro}
                      onChange={(e: any) => updateField('bairro', e.target.value)}
                    />
                    <Field 
                      label="Rua / Avenida" 
                      placeholder="Ex: Via AL4"
                      value={formData.rua}
                      onChange={(e: any) => updateField('rua', e.target.value)}
                    />
                    <Field 
                      label="Número / Porta" 
                      placeholder="Ex: 42"
                      value={formData.numero}
                      onChange={(e: any) => updateField('numero', e.target.value)}
                    />
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                      <Field 
                        label="Telefone Principal" 
                        placeholder="+244 923 000 000" 
                        required 
                        value={formData.telPrincipal}
                        onChange={(e: any) => updateField('telPrincipal', e.target.value)}
                      />
                      <Field 
                        label="Telefone Alternativo" 
                        placeholder="+244 222 000 000" 
                        value={formData.telAlt}
                        onChange={(e: any) => updateField('telAlt', e.target.value)}
                      />
                      <Field 
                        label="Email Institucional" 
                        placeholder="geral@instituicao.ao" 
                        required 
                        value={formData.emailInst}
                        onChange={(e: any) => updateField('emailInst', e.target.value)}
                      />
                      <Field 
                        label="Website (Opcional)" 
                        placeholder="https://www.instituicao.ao" 
                        value={formData.website}
                        onChange={(e: any) => updateField('website', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">3. Responsável Legal & Licenciamento</h2>
                    <p className="text-text-gray text-sm">Informações do Diretor Geral e legalidade da instituição.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field 
                      label="Nome do Diretor Geral" 
                      placeholder="Nome Completo" 
                      required 
                      value={formData.nomeDiretor}
                      onChange={(e: any) => updateField('nomeDiretor', e.target.value)}
                    />
                    <Field 
                      label="Número do B.I." 
                      placeholder="000000000LA000" 
                      required 
                      value={formData.biDiretor}
                      onChange={(e: any) => updateField('biDiretor', e.target.value)}
                    />
                    <Field 
                      label="Contacto Directo" 
                      placeholder="+244 9XX XXX XXX" 
                      value={formData.telDiretor}
                      onChange={(e: any) => updateField('telDiretor', e.target.value)}
                    />
                    <Field 
                      label="Email do Diretor" 
                      placeholder="diretor@exemplo.ao" 
                      required 
                      value={formData.emailDiretor}
                      onChange={(e: any) => updateField('emailDiretor', e.target.value)}
                    />
                    
                    <div className="md:col-span-2 pt-4 border-t border-gray-100 space-y-6">
                       <h3 className="text-xs font-bold uppercase tracking-widest text-primary-green">Dados do Alvará / Licença</h3>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Field 
                             label="Número do Alvará" 
                             placeholder="Ex: 1245/2024" 
                             className="md:col-span-1" 
                             value={formData.alvara}
                             onChange={(e: any) => updateField('alvara', e.target.value)}
                          />
                          <Field 
                            label="Data de Emissão" 
                            type="date" 
                            className="md:col-span-1" 
                            value={formData.emissao}
                            onChange={(e: any) => updateField('emissao', e.target.value)}
                          />
                          <Field 
                            label="Validade" 
                            type="date" 
                            className="md:col-span-1" 
                            value={formData.validade}
                            onChange={(e: any) => updateField('validade', e.target.value)}
                          />
                       </div>
                       <Field 
                         label="Entidade Emissora" 
                         placeholder="Ex: Ministério da Educação" 
                         value={formData.entidade}
                         onChange={(e: any) => updateField('entidade', e.target.value)}
                       />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">4. Estrutura Académica Inicial</h2>
                    <p className="text-text-gray text-sm">Defina os níveis e classes que o sistema deve gerir.</p>
                  </header>
                  <div className="space-y-8">
                     <div className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300">
                        <label className="text-[10px] font-extrabold text-text-gray uppercase tracking-widest mb-4 block">Nível de Ensino Principal (Selecionar apenas um)</label>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                           {['Colégio (Primário e I Ciclo)', 'PUNIV / Médio', 'Ensino Superior'].map((nivel) => (
                             <label key={nivel} className="flex items-center gap-3 p-4 bg-white border rounded-lg cursor-pointer hover:border-primary-green transition-all group">
                                <input 
                                  type="radio" 
                                  name="nivel_unico"
                                  checked={formData.niveis.includes(nivel)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      const nextNiveis = [nivel];
                                      
                                      // Automate division based on level
                                      // Higher Education -> Semesters, others -> Trimesters
                                      const hasSuperior = nivel === 'Ensino Superior';
                                      const nextDivisao = hasSuperior ? 'Semestres' : 'Trimestres';
                                      
                                      setFormData(prev => ({ 
                                        ...prev, 
                                        niveis: nextNiveis, 
                                        divisao: nextDivisao 
                                      }));
                                    }
                                  }}
                                  className="w-4 h-4 accent-primary-green" 
                                />
                                <span className="text-xs font-bold text-text-dark group-hover:text-primary-green">{nivel}</span>
                             </label>
                           ))}
                        </div>
                     </div>

                     <div className="p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
                        <p className="text-xs text-blue-800 font-medium">O EduGestão criará automaticamente os perfis de Diretor Pedagógico, Secretaria e Finanças após a conclusão.</p>
                     </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">5. Financeiro & Calendário</h2>
                    <p className="text-text-gray text-sm">Regras de negócio e datas críticas do ano lectivo.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-primary-green">Moeda do Sistema</h3>
                        <Field label="Moeda Padrão" value="Kwanza (Kz)" disabled />
                        <p className="text-[10px] text-text-gray italic leading-tight">A gestão de valores e taxas poderá ser configurada detalhadamente no painel administrativo após o primeiro acesso.</p>
                     </div>

                     <div className="space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-primary-green">Ciclo Lectivo 2024/2025</h3>
                        <div className="grid grid-cols-2 gap-4">
                           <Field 
                              label="Início das Aulas" 
                              type="date" 
                              value={formData.inicioAulas}
                              onChange={(e: any) => updateField('inicioAulas', e.target.value)}
                           />
                           <Field 
                              label="Fim das Aulas" 
                              type="date" 
                              value={formData.fimAulas}
                              onChange={(e: any) => updateField('fimAulas', e.target.value)}
                           />
                        </div>
                        <div className="pt-4 border-t border-gray-100 italic">
                           <p className="text-[10px] text-text-gray">
                              A divisão do ano lectivo foi configurada como <span className="font-bold text-primary-green uppercase">{formData.divisao}</span> com base nos níveis de ensino selecionados.
                           </p>
                        </div>
                     </div>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-extrabold text-text-dark tracking-tight">6. Personalização & Segurança</h2>
                    <p className="text-text-gray text-sm">Identidade visual e acesso prioritário.</p>
                  </header>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-6">
                        <div className="space-y-4">
                           <h3 className="text-xs font-bold uppercase tracking-widest text-primary-green">Identidade Visual</h3>
                           <div className="flex items-center gap-6">
                              <div className="w-24 h-24 bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-primary-green hover:text-primary-green transition-all cursor-pointer">
                                 <Upload className="w-6 h-6 mb-1" />
                                 <span className="text-[8px] font-bold uppercase">Logotipo</span>
                              </div>
                              <div className="flex-1 space-y-2">
                                 <p className="text-xs font-bold text-text-dark">Subir Símbolo / Brasão</p>
                                 <p className="text-[10px] text-text-gray leading-tight">PNG ou JPG transparente (Min 512x512px)</p>
                                 <button className="text-[9px] font-extrabold text-primary-green uppercase tracking-[0.2em] border border-accent-green/30 px-3 py-1 rounded hover:bg-light-green transition-colors">Escolher Arquivo</button>
                              </div>
                           </div>
                        </div>

                        <div className="space-y-3">
                           <label className="text-[10px] font-extrabold text-text-gray uppercase tracking-widest">Cor Principal da Instituição (Brand)</label>
                           <div className="flex gap-3">
                              {['#008a5d', '#1e40af', '#b91c1c', '#ea580c', '#6d28d9'].map(color => (
                                <button key={color} className="w-8 h-8 rounded-full border-2 border-white ring-1 ring-gray-200" style={{ backgroundColor: color }} />
                              ))}
                              <button className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400">+</button>
                           </div>
                        </div>
                     </div>

                     <div className="bg-primary-green/5 p-6 rounded-2xl border border-accent-green/10 space-y-6">
                        <div className="flex items-center gap-3 border-b border-accent-green/10 pb-4">
                           <Shield className="text-primary-green w-5 h-5" />
                           <h3 className="font-bold text-text-dark">Acesso Administrador</h3>
                        </div>
                        <div className="space-y-4">
                           <p className="text-xs font-medium text-text-gray italic leading-relaxed">
                             Este cadastro criará um perfil de "Diretor Geral" usando o email fornecido no passo 3. Este será o utilizador principal para configurar todo o sistema.
                           </p>
                           <div className="space-y-2">
                              <label className="text-[10px] font-extrabold text-text-gray uppercase tracking-widest">Definir Senha Mestra</label>
                              <input 
                                type="password" 
                                value={formData.password}
                                onChange={(e) => updateField('password', e.target.value)}
                                placeholder="Mínimo 8 caracteres" 
                                className="w-full px-4 py-3 bg-white border border-border-subtle rounded-lg text-sm outline-none focus:border-accent-green shadow-inner" 
                              />
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-orange-50/50 rounded-xl border border-orange-100 mt-6">
                     <input 
                        type="checkbox" 
                        checked={formData.termsAccepted}
                        onChange={(e) => updateField('termsAccepted', e.target.checked)}
                        className="w-5 h-5 accent-primary-green mt-0.5" 
                     />
                     <p className="text-[10px] font-bold text-orange-900 leading-normal uppercase">
                        Confirmo que todas as informações prestadas são verídicas e que a instituição actua conforme a legislação em vigor no Ministério da Educação de Angola.
                     </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-12 border-t border-gray-100 mt-auto">
            {step > 1 ? (
              <button 
                onClick={prevStep}
                className="flex items-center gap-2 px-6 py-3 border border-border-subtle rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-all"
              >
                Anterior
              </button>
            ) : <div />}

            <div className="flex gap-4">
              {step < totalSteps ? (
                <button 
                  onClick={nextStep}
                  className="flex items-center gap-2 px-10 py-3 bg-primary-green text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary-green/20 hover:opacity-90 active:scale-95 transition-all"
                >
                  Próximo Passo <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button 
                  onClick={() => {
                    const errorMsg = validateStep(step);
                    if (errorMsg) {
                      setError(errorMsg);
                      return;
                    }
                    onSuccess();
                  }}
                  className="flex items-center gap-2 px-10 py-4 bg-accent-green text-white rounded-xl text-sm font-bold uppercase tracking-widest shadow-xl shadow-accent-green/20 hover:opacity-90 active:scale-95 transition-all animate-pulse"
                >
                  Concluir Registro <CheckCircle2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Field = ({ label, placeholder, type = 'text', required = false, disabled = false, value, onChange, className, maxLength }: any) => (
  <div className={cn("flex flex-col gap-1.5", className)}>
    <label className="text-[10px] font-extrabold text-text-gray uppercase tracking-widest flex items-center gap-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input 
      type={type}
      placeholder={placeholder}
      disabled={disabled}
      value={value}
      onChange={onChange}
      required={required}
      maxLength={maxLength}
      className="w-full px-4 py-3 bg-gray-50 border border-border-subtle rounded-lg text-sm outline-none focus:border-accent-green shadow-none transition-all disabled:opacity-50" 
    />
  </div>
);

