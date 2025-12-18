import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import {
  LayoutDashboard,
  TrendingUp,
  CheckSquare,
  FolderOpen,
  Settings,
  Bell,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  Clock,
  Eye,
  MousePointer,
  DollarSign,
  MessageSquare,
  Plus,
  Filter,
  Search,
  MoreVertical,
  UploadCloud,
  FileVideo,
  FileImage,
  FileText,
  AlertCircle,
  CreditCard,
  ArrowRight,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts';

// --- PALETA DE CORES ETZ ---
const COLORS = {
  primary: '#3b5d43', // Verde escuro
  secondary: '#6b4e36', // Marrom
  background: '#f7f5f2', // Bege claro
  accent: '#daa520', // Dourado
  white: '#ffffff',
  text: '#1f2937',
};

// --- MOCK DATA ---

const performanceData = [
  { name: 'Mês 1', seguidores: 1200, engajamento: 2.1 },
  { name: 'Mês 2', seguidores: 1800, engajamento: 2.4 },
  { name: 'Mês 3', seguidores: 3500, engajamento: 3.8 },
  { name: 'Atual', seguidores: 5200, engajamento: 4.5 },
];

const projectsDataInitial = [
  {
    id: 1,
    title: 'Edição: Vídeo Depoimento',
    status: 'produção',
    type: 'Vídeo',
    date: 'Hoje',
    deadline: '3 dias',
  },
  {
    id: 2,
    title: 'Posts Carrossel: Dicas',
    status: 'aprovação',
    type: 'Design',
    date: 'Ontem',
    deadline: '2 dias',
  },
  {
    id: 3,
    title: 'Landing Page: Lançamento',
    status: 'fila',
    type: 'LP',
    date: '20 Dez',
    deadline: '7 dias',
  },
];

const planningData = [
  { day: 5, title: 'Reunião Mensal', type: 'meeting' },
  { day: 10, title: 'Entrega Criativos', type: 'delivery' },
  { day: 15, title: 'Vencimento Fatura', type: 'finance' },
  { day: 20, title: 'Início Campanha Ads', type: 'ads' },
  { day: 25, title: 'Relatório Parcial', type: 'report' },
];

const filesData = [
  { id: 1, name: 'Relatório_Evolução.pdf', size: '2.4 MB', type: 'PDF' },
  { id: 2, name: 'Pack_Stories_Dezembro.zip', size: '150 MB', type: 'ZIP' },
];

// --- COMPONENTS ---

const StatusBadge = ({ status }: { status: string }) => {
  const styles: any = {
    fila: 'bg-gray-100 text-gray-600',
    produção: { backgroundColor: '#e8f5e9', color: COLORS.primary },
    aprovação: { backgroundColor: '#fff8e1', color: '#b7891b' }, // Amarelo dourado suave
    concluido: 'bg-green-100 text-green-600',
  };

  const labels: any = {
    fila: 'Na Fila',
    produção: 'Em Produção',
    aprovação: 'Aprovação',
    concluido: 'Entregue',
  };

  const style = typeof styles[status] === 'object' ? styles[status] : {};
  const className = typeof styles[status] === 'string' ? styles[status] : '';

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${className}`}
      style={style}
    >
      {labels[status] || status}
    </span>
  );
};

const MetricCard = ({
  title,
  value,
  change,
  isPositive,
  icon: Icon,
  subtext,
}: any) => (
  <div className="bg-white p-6 rounded-xl border border-[#e5e7eb] shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div
        className="p-2 rounded-lg"
        style={{ backgroundColor: `${COLORS.primary}15` }}
      >
        <Icon className="w-6 h-6" style={{ color: COLORS.primary }} />
      </div>
      <div
        className={`flex items-center text-sm font-medium ${
          isPositive ? 'text-green-600' : 'text-red-500'
        }`}
      >
        {isPositive ? (
          <ArrowUpRight size={16} className="mr-1" />
        ) : (
          <ArrowDownRight size={16} className="mr-1" />
        )}
        {change}
      </div>
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-bold text-slate-800">{value}</span>
      {subtext && <span className="text-xs text-slate-400">{subtext}</span>}
    </div>
  </div>
);

const UploadModal = ({ isOpen, onClose, onSubmit }: any) => {
  const [fileType, setFileType] = useState('video');
  const [deadline, setDeadline] = useState('3 dias úteis');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false); // Novo estado de loading
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fileType === 'image') setDeadline('2 dias úteis');
    else if (fileType === 'video') setDeadline('3 dias úteis');
    else if (fileType === 'lp') setDeadline('7 dias úteis');
    else setDeadline('Sob consulta');
  }, [fileType]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // --- LÓGICA DO SUPABASE ---
  const handleSubmit = async () => {
    if (!selectedFile) {
      alert('Por favor, selecione um arquivo primeiro!');
      return;
    }

    try {
      setIsUploading(true); // Ativa o "Enviando..."

      // 1. Gera um nome único para o arquivo
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // 2. Faz o upload para o Supabase
      const { error: uploadError } = await supabase.storage
        .from('arquivos')
        .upload(filePath, selectedFile);

      if (uploadError) {
        throw uploadError;
      }

      // 3. Sucesso!
      alert('Arquivo enviado com sucesso para o Supabase!');
      onSubmit(selectedFile);
      setSelectedFile(null);
      onClose();
    } catch (error: any) {
      alert('Erro ao enviar: ' + error.message);
    } finally {
      setIsUploading(false); // Desativa o loading
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-scaleIn">
        <div
          className="p-6 border-b border-slate-100 flex justify-between items-center"
          style={{ backgroundColor: COLORS.background }}
        >
          <h3 className="text-lg font-bold" style={{ color: COLORS.primary }}>
            Enviar Material Bruto
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            style={{ display: 'none' }}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              O que você está enviando?
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setFileType('image')}
                className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-2 transition-all ${
                  fileType === 'image'
                    ? 'border-[#daa520] bg-[#daa520]/10 text-[#6b4e36]'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <FileImage size={24} /> Imagens
              </button>
              <button
                onClick={() => setFileType('video')}
                className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-2 transition-all ${
                  fileType === 'video'
                    ? 'border-[#daa520] bg-[#daa520]/10 text-[#6b4e36]'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <FileVideo size={24} /> Vídeos
              </button>
              <button
                onClick={() => setFileType('lp')}
                className={`p-3 rounded-lg border text-sm font-medium flex flex-col items-center gap-2 transition-all ${
                  fileType === 'lp'
                    ? 'border-[#daa520] bg-[#daa520]/10 text-[#6b4e36]'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                <FileText size={24} /> Conteúdo LP
              </button>
            </div>
          </div>

          <div
            className="p-4 rounded-lg border flex items-start gap-3"
            style={{ backgroundColor: '#fdfbf7', borderColor: '#eaddc5' }}
          >
            <Clock
              size={20}
              style={{ color: COLORS.accent }}
              className="flex-shrink-0 mt-0.5"
            />
            <div>
              <p
                className="text-sm font-bold"
                style={{ color: COLORS.secondary }}
              >
                Prazo Estimado de Entrega:
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Para este tipo de material, nosso prazo padrão é de{' '}
                <strong style={{ color: COLORS.primary }}>{deadline}</strong>{' '}
                após o upload.
              </p>
            </div>
          </div>

          <div
            onClick={triggerFileSelect}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors cursor-pointer ${
              selectedFile
                ? 'border-green-500 bg-green-50'
                : 'border-slate-300 text-slate-500 hover:border-[#3b5d43] hover:bg-[#3b5d43]/5'
            }`}
          >
            {selectedFile ? (
              <>
                <div className="bg-green-100 p-3 rounded-full mb-2 text-green-600">
                  <CheckSquare size={32} />
                </div>
                <span className="text-sm font-bold text-green-700">
                  {selectedFile.name}
                </span>
                <span className="text-xs text-green-600 mt-1">
                  Clique para trocar o arquivo
                </span>
              </>
            ) : (
              <>
                <UploadCloud size={40} className="mb-2" />
                <span className="text-sm font-medium">
                  Clique para selecionar do computador
                </span>
                <span className="text-xs mt-1 text-slate-400">Max 2GB</span>
              </>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedFile || isUploading}
            className={`px-4 py-2 text-white rounded-lg font-medium transition-colors shadow-lg flex items-center gap-2 ${
              !selectedFile || isUploading
                ? 'opacity-50 cursor-not-allowed'
                : ''
            }`}
            style={{ backgroundColor: COLORS.primary }}
          >
            {isUploading ? 'Enviando...' : 'Confirmar Upload'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
// --- COMPONENTE DE LOGIN/CADASTRO ---

// --- COMPONENTE DE LOGIN/CADASTRO (CONECTADO AO SUPABASE) ---

const AuthScreen = ({ onLogin }: any) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Variáveis para guardar o que a pessoa digita
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isLogin) {
      // --- LOGICA DE LOGIN ---
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        alert('Erro ao entrar: ' + error.message);
      } else {
        // Sucesso!
        onLogin();
      }
    } else {
      // --- LOGICA DE CADASTRO ---
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            company_name: companyName, // Salva o nome da empresa junto
          },
        },
      });

      if (error) {
        alert('Erro ao cadastrar: ' + error.message);
      } else {
        alert(
          'Cadastro realizado com sucesso! Verifique seu e-mail para confirmar a conta antes de entrar.'
        );
        setIsLogin(true); // Volta para a tela de login
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f7f5f2]">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Lado Esquerdo - Visual */}
        <div
          className="w-full md:w-1/2 p-10 flex flex-col justify-center items-center text-white relative overflow-hidden"
          style={{ backgroundColor: COLORS.primary }}
        >
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 text-center">
            <img
              src="/logo-etz.jpg"
              alt="ETZ"
              className="w-24 h-24 object-contain mx-auto mb-6 rounded-full shadow-lg bg-white p-1"
            />
            <h2 className="text-3xl font-bold mb-2">Bem-vindo ao Portal</h2>
            <p className="text-green-100">
              Gerencie seu universo digital com transparência e agilidade.
            </p>
          </div>
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-[#daa520]/20 rounded-full translate-x-1/2 translate-y-1/2"></div>
        </div>

        {/* Lado Direito - Formulário Real */}
        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">
            {isLogin ? 'Acesse sua conta' : 'Crie sua conta'}
          </h3>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Nome da Empresa
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#3b5d43] outline-none"
                  placeholder="Ex: Minha Loja Ltda"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                E-mail Corporativo
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#3b5d43] outline-none"
                placeholder="voce@empresa.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">
                Senha
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-[#3b5d43] outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg text-white font-bold transition-transform active:scale-95 shadow-lg flex items-center justify-center gap-2"
              style={{
                backgroundColor: isLogin ? COLORS.primary : COLORS.secondary,
              }}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isLogin ? 'Entrar no Portal' : 'Cadastrar Empresa'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? 'Ainda não é cliente?' : 'Já tem acesso?'}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 font-bold hover:underline"
              style={{ color: COLORS.accent }}
            >
              {isLogin ? 'Solicitar Acesso' : 'Fazer Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default function AgencyPortal() {
  // Estado de Autenticação
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Estados de Navegação e Layout
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Mock Date for Payment Alert
  // ... (o resto do código continua igual daqui para baixo)

  // Mock Date for Payment Alert
  const today = new Date();
  const paymentDueDay = 15;
  const isPaymentDue = today.getDate() === paymentDueDay;

  // Responsive handler
  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6 animate-fadeIn">
            {/* Header com Saudação e Alerta Financeiro */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2
                  className="text-2xl font-bold"
                  style={{ color: COLORS.primary }}
                >
                  Olá, Cliente Etz!
                </h2>
                <p className="text-slate-500 text-sm">
                  Você está em seu universo digital, aproveite cada detalhe do
                  seu negócio!
                </p>
              </div>

              {/* Card Financeiro */}
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
                  isPaymentDue
                    ? 'bg-red-50 border-red-200'
                    : 'bg-white border-slate-200'
                } shadow-sm`}
              >
                <div
                  className={`p-2 rounded-full ${
                    isPaymentDue
                      ? 'bg-red-100 text-red-600'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  <CreditCard size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    Próxima Mensalidade
                  </p>
                  <p
                    className={`text-sm font-bold ${
                      isPaymentDue ? 'text-red-600' : 'text-slate-800'
                    }`}
                  >
                    {isPaymentDue ? 'VENCE HOJE!' : 'Vence dia 15/Dez'}
                  </p>
                </div>
                {isPaymentDue && (
                  <button className="ml-2 px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700">
                    Pagar
                  </button>
                )}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Alcance Total"
                value="45.2k"
                change="+12%"
                isPositive={true}
                icon={Eye}
              />
              <MetricCard
                title="Leads Qualificados"
                value="342"
                change="+5%"
                isPositive={true}
                icon={MousePointer}
                subtext="CPL R$ 2,50"
              />
              <MetricCard
                title="Investimento Ads"
                value="R$ 1.2k"
                change="No alvo"
                isPositive={true}
                icon={DollarSign}
              />
              <MetricCard
                title="Entregas Pendentes"
                value="3"
                change="No prazo"
                isPositive={true}
                icon={Clock}
                subtext="1 Aprovação"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Antes x Depois - Comparativo */}
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h3
                    className="text-lg font-bold"
                    style={{ color: COLORS.secondary }}
                  >
                    Evolução do Projeto
                  </h3>
                  <span className="text-xs px-2 py-1 rounded bg-[#f7f5f2] text-[#3b5d43] font-medium border border-[#3b5d43]/20">
                    Desde o Início
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 mb-8 relative">
                  {/* Inicio */}
                  <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center opacity-70 grayscale">
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-bold mb-2">
                      Início do Contrato
                    </p>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-slate-400">Seguidores</p>
                        <p className="text-xl font-bold text-slate-600">
                          1.205
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Engajamento</p>
                        <p className="text-xl font-bold text-slate-600">1.8%</p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md border border-slate-100">
                    <ArrowRight size={20} style={{ color: COLORS.accent }} />
                  </div>

                  {/* Hoje */}
                  <div
                    className="flex-1 bg-white p-4 rounded-xl border-2 text-center shadow-lg relative overflow-hidden"
                    style={{ borderColor: COLORS.accent }}
                  >
                    <div className="absolute top-0 right-0 bg-[#daa520] text-white text-[10px] px-2 py-0.5 rounded-bl-lg font-bold">
                      HOJE
                    </div>
                    <p
                      className="text-xs uppercase tracking-wide font-bold mb-2"
                      style={{ color: COLORS.primary }}
                    >
                      Tempo Real
                    </p>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-slate-400">Seguidores</p>
                        <p className="text-2xl font-bold text-slate-800">
                          5.402
                        </p>
                        <span className="text-xs text-green-600 bg-green-50 px-1 rounded">
                          +348%
                        </span>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Engajamento</p>
                        <p className="text-2xl font-bold text-slate-800">
                          4.5%
                        </p>
                        <span className="text-xs text-green-600 bg-green-50 px-1 rounded">
                          +150%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient
                          id="colorGrowth"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor={COLORS.primary}
                            stopOpacity={0.1}
                          />
                          <stop
                            offset="95%"
                            stopColor={COLORS.primary}
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                      />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: 'none',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="seguidores"
                        stroke={COLORS.primary}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorGrowth)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Planejamento Mensal Miniatura */}
              <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h3
                    className="text-lg font-bold"
                    style={{ color: COLORS.secondary }}
                  >
                    Agenda do Mês
                  </h3>
                  <button
                    onClick={() => setActiveTab('planejamento')}
                    className="text-xs font-medium hover:underline"
                    style={{ color: COLORS.primary }}
                  >
                    Ver completo
                  </button>
                </div>

                <div className="space-y-4 flex-1">
                  {planningData.slice(0, 4).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 group">
                      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-[#f7f5f2] border border-slate-200 group-hover:border-[#daa520] transition-colors">
                        <span className="text-xs font-semibold text-slate-400 uppercase">
                          Dez
                        </span>
                        <span className="text-lg font-bold text-slate-700">
                          {item.day}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 capitalize">
                          {item.type === 'finance'
                            ? 'Financeiro'
                            : item.type === 'delivery'
                            ? 'Entrega Importante'
                            : 'Planejamento'}
                        </p>
                      </div>
                      {item.type === 'finance' && (
                        <div className="ml-auto text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">
                          Vencimento
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="mt-6 w-full py-3 rounded-lg text-white font-medium flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: COLORS.secondary }}
                >
                  <UploadCloud size={18} />
                  Enviar Material para Edição
                </button>
              </div>
            </div>
          </div>
        );

      case 'planejamento':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center">
              <h2
                className="text-2xl font-bold"
                style={{ color: COLORS.primary }}
              >
                Planejamento Mensal
              </h2>
              <span className="text-slate-500">Dezembro 2024</span>
            </div>

            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
              {/* Calendário Visual Simplificado */}
              <div className="grid grid-cols-7 gap-2 mb-2">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => (
                  <div
                    key={d}
                    className="text-center text-xs font-bold text-slate-400 uppercase py-2"
                  >
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 31 }).map((_, i) => {
                  const day = i + 1;
                  const event = planningData.find((e) => e.day === day);
                  return (
                    <div
                      key={day}
                      className={`min-h-[80px] border rounded-lg p-2 flex flex-col justify-between transition-colors ${
                        event
                          ? 'bg-[#f7f5f2] border-[#3b5d43]/20'
                          : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          event ? 'text-[#3b5d43]' : 'text-slate-400'
                        }`}
                      >
                        {day}
                      </span>
                      {event && (
                        <div
                          className="text-[10px] p-1 rounded font-medium truncate"
                          style={{
                            backgroundColor:
                              event.type === 'finance'
                                ? '#fee2e2'
                                : COLORS.primary,
                            color:
                              event.type === 'finance' ? '#ef4444' : '#fff',
                          }}
                        >
                          {event.title}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'projetos':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2
                  className="text-2xl font-bold"
                  style={{ color: COLORS.primary }}
                >
                  Demandas em Andamento
                </h2>
                <p className="text-slate-500 text-sm">
                  Acompanhe o status e prazos.
                </p>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-lg"
                style={{ backgroundColor: COLORS.accent }}
              >
                <Plus size={18} />
                Nova Solicitação
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projectsDataInitial.map((project) => (
                <div
                  key={project.id}
                  className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer relative overflow-hidden"
                >
                  <div
                    className={`absolute top-0 left-0 w-1 h-full`}
                    style={{
                      backgroundColor:
                        project.status === 'produção'
                          ? COLORS.primary
                          : project.status === 'aprovação'
                          ? COLORS.accent
                          : '#94a3b8',
                    }}
                  ></div>
                  <div className="pl-2">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        {project.type}
                      </span>
                      <StatusBadge status={project.status} />
                    </div>
                    <h4 className="font-semibold text-slate-800 mb-2">
                      {project.title}
                    </h4>

                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-50">
                      <div
                        className="flex items-center gap-1 text-xs font-medium"
                        style={{ color: COLORS.secondary }}
                      >
                        <Clock size={14} />
                        <span>Entrega em: {project.deadline}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'arquivos':
        return (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2
                className="text-2xl font-bold"
                style={{ color: COLORS.primary }}
              >
                Arquivos
              </h2>
            </div>
            {/* Tabela Simplificada */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              {filesData.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 border-b border-slate-50 last:border-0 hover:bg-[#f7f5f2] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-slate-500">
                      <FolderOpen size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {file.size} • {file.type}
                      </p>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                    <Download size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <div>Em construção</div>;
    }
  };
  // --- BLOQUEIO DE SEGURANÇA ---
  if (!isAuthenticated) {
    return <AuthScreen onLogin={() => setIsAuthenticated(true)} />;
  }
  // -----------------------------
  return (
    <div
      className="min-h-screen flex font-sans text-slate-900"
      style={{ backgroundColor: COLORS.background }}
    >
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={() => alert('Arquivos enviados! O prazo começará a contar.')}
      />

      {/* Sidebar Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 h-screen w-72 bg-white border-r border-slate-200 flex-shrink-0 z-30 transition-transform duration-300 ease-in-out ${
          sidebarOpen
            ? 'translate-x-0'
            : '-translate-x-full md:translate-x-0 md:w-20 lg:w-72'
        }`}
      >
        <div className="p-6 border-b border-slate-100 flex items-center gap-3 justify-between md:justify-center lg:justify-start">
          <div className="flex items-center gap-3">
            {/* Logo Conceitual ETZ */}
            {/* Logo Imagem */}
            <img
              src="/logo-etz.jpg"
              alt="ETZ Publicidade"
              className="w-16 h-16 object-contain hover:scale-105 transition-transform"
            />
            <div className="md:hidden lg:block">
              <span
                className="font-bold text-lg leading-tight block"
                style={{ color: COLORS.primary }}
              >
                ETZ
              </span>
              <span className="text-[10px] uppercase tracking-widest text-slate-400 block">
                Publicidade Digital
              </span>
            </div>
          </div>
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-slate-400"
            >
              <X size={24} />
            </button>
          )}
        </div>

        <nav className="p-4 space-y-2 mt-4">
          <SidebarItem
            icon={LayoutDashboard}
            label="Visão Geral"
            active={activeTab === 'dashboard'}
            onClick={() => {
              setActiveTab('dashboard');
              if (isMobile) setSidebarOpen(false);
            }}
            colors={COLORS}
          />
          <SidebarItem
            icon={Calendar}
            label="Planejamento"
            active={activeTab === 'planejamento'}
            onClick={() => {
              setActiveTab('planejamento');
              if (isMobile) setSidebarOpen(false);
            }}
            colors={COLORS}
          />
          <SidebarItem
            icon={CheckSquare}
            label="Demandas & Prazos"
            active={activeTab === 'projetos'}
            onClick={() => {
              setActiveTab('projetos');
              if (isMobile) setSidebarOpen(false);
            }}
            colors={COLORS}
          />
          <SidebarItem
            icon={FolderOpen}
            label="Arquivos"
            active={activeTab === 'arquivos'}
            onClick={() => {
              setActiveTab('arquivos');
              if (isMobile) setSidebarOpen(false);
            }}
            colors={COLORS}
          />
        </nav>

        {/* Botão de Upload na Sidebar para acesso rápido */}
        <div className="px-4 mt-4 md:hidden lg:block">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-transform hover:scale-[1.02] shadow-md"
            style={{ backgroundColor: COLORS.accent, color: COLORS.secondary }}
          >
            <UploadCloud size={18} />
            <span>Enviar Arquivos</span>
          </button>
        </div>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
            <div
              className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border-2 shadow-sm"
              style={{ borderColor: COLORS.accent }}
            >
              <img
                src="[https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100](https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100)"
                alt="Cliente"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:hidden lg:block overflow-hidden">
              <p
                className="text-sm font-semibold truncate group-hover:text-[#daa520] transition-colors"
                style={{ color: COLORS.secondary }}
              >
                Cliente Premium
              </p>
              <p className="text-xs text-slate-400 truncate">
                Sua Empresa Ltda.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between sticky top-0 z-10 bg-opacity-90 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg md:hidden"
            >
              <Menu size={20} />
            </button>
            <h1
              className="text-lg font-semibold hidden md:block"
              style={{ color: COLORS.secondary }}
            >
              {activeTab === 'dashboard' && 'Visão Geral'}
              {activeTab === 'planejamento' && 'Calendário de Ações'}
              {activeTab === 'projetos' && 'Gestão de Demandas'}
              {activeTab === 'arquivos' && 'Biblioteca'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:bg-[#f7f5f2] rounded-full transition-all relative">
              <Bell
                size={20}
                style={{ color: isPaymentDue ? '#ef4444' : 'inherit' }}
              />
              {isPaymentDue && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              )}
            </button>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <button
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-white text-sm font-medium transition-colors shadow-sm"
              style={{ backgroundColor: COLORS.primary }}
            >
              <MessageSquare size={16} />
              <span className="hidden sm:inline">Suporte WhatsApp</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="p-6 md:p-8 max-w-7xl mx-auto">{renderContent()}</div>
      </main>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function SidebarItem({ icon: Icon, label, active, onClick, colors }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        active
          ? 'text-white shadow-md'
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      }`}
      style={
        active
          ? {
              backgroundColor: colors.primary,
              boxShadow: `0 4px 12px ${colors.primary}40`,
            }
          : {}
      }
    >
      <Icon size={20} className={active ? 'text-[#daa520]' : ''} />
      <span className={`font-medium text-sm md:hidden lg:block`}>{label}</span>
    </button>
  );
}
