import { useState, useMemo } from "react";
import {
  Car, Wrench, Shield, MapPin, Droplet, Disc, Wind, Battery, Gauge,
  Calendar, CheckCircle2, Circle, AlertTriangle, Building2, Settings,
  Zap, Filter, Cog, RotateCw, ThermometerSun, Search, ChevronRight,
  CircleDollarSign, RefreshCw, type LucideIcon
} from "lucide-react";

// ----------------------- BASE DE DADOS (estilo FIPE) -----------------------
const FIPE: Record<string, { garantia: number; modelos: Record<string, Record<number, number>> }> = {
  Volkswagen: {
    garantia: 3,
    modelos: {
      "Gol 1.0": { 2024: 75000, 2022: 64000, 2020: 54000, 2018: 44000 },
      "Polo 1.0 TSI": { 2024: 105000, 2022: 92000, 2020: 78000 },
      "Virtus 1.0 TSI": { 2024: 115000, 2022: 99000, 2020: 84000 },
      "T-Cross 1.4 TSI": { 2024: 160000, 2022: 140000, 2020: 118000 },
      "Nivus 1.0 TSI": { 2024: 135000, 2022: 118000, 2021: 108000 },
    },
  },
  Chevrolet: {
    garantia: 3,
    modelos: {
      "Onix 1.0": { 2024: 88000, 2022: 75000, 2020: 62000, 2018: 50000 },
      "Onix Plus 1.0": { 2024: 95000, 2022: 82000, 2020: 68000 },
      "Tracker 1.0 Turbo": { 2024: 135000, 2022: 118000, 2020: 100000 },
      "Spin 1.8": { 2024: 130000, 2022: 110000, 2020: 88000 },
      "S10 2.8 Diesel": { 2024: 250000, 2022: 215000, 2020: 175000 },
    },
  },
  Fiat: {
    garantia: 3,
    modelos: {
      "Mobi 1.0": { 2024: 72000, 2022: 62000, 2020: 48000 },
      "Argo 1.0": { 2024: 85000, 2022: 72000, 2020: 58000 },
      "Cronos 1.3": { 2024: 95000, 2022: 80000, 2020: 65000 },
      "Pulse 1.0 Turbo": { 2024: 130000, 2022: 115000 },
      "Strada 1.3": { 2024: 110000, 2022: 95000, 2020: 75000 },
      "Toro 2.0 Diesel": { 2024: 200000, 2022: 170000, 2020: 140000 },
    },
  },
  Ford: {
    garantia: 3,
    modelos: {
      "Ka 1.0": { 2022: 65000, 2020: 52000, 2018: 42000 },
      "Territory 1.5 Turbo": { 2024: 200000, 2022: 165000 },
      "Ranger 3.2 Diesel": { 2024: 290000, 2022: 230000, 2020: 180000 },
    },
  },
  Toyota: {
    garantia: 3,
    modelos: {
      "Corolla 2.0": { 2024: 175000, 2022: 150000, 2020: 125000 },
      "Corolla Cross 2.0": { 2024: 200000, 2022: 175000 },
      "Yaris 1.5": { 2024: 115000, 2022: 98000, 2020: 82000 },
      "Hilux 2.8 Diesel": { 2024: 320000, 2022: 270000, 2020: 215000 },
    },
  },
  Honda: {
    garantia: 3,
    modelos: {
      "City 1.5": { 2024: 130000, 2022: 110000, 2020: 92000 },
      "Civic 2.0": { 2022: 160000, 2020: 130000 },
      "HR-V 1.5": { 2024: 175000, 2022: 150000, 2020: 125000 },
      "Fit 1.5": { 2020: 90000, 2018: 75000 },
    },
  },
  Hyundai: {
    garantia: 5,
    modelos: {
      "HB20 1.0": { 2024: 90000, 2022: 77000, 2020: 62000, 2018: 50000 },
      "HB20S 1.0": { 2024: 98000, 2022: 84000, 2020: 68000 },
      "Creta 1.0 Turbo": { 2024: 145000, 2022: 125000, 2020: 105000 },
    },
  },
  Renault: {
    garantia: 3,
    modelos: {
      "Kwid 1.0": { 2024: 73000, 2022: 62000, 2020: 50000 },
      "Sandero 1.0": { 2022: 72000, 2020: 58000 },
      "Duster 1.6": { 2024: 130000, 2022: 110000, 2020: 90000 },
      "Kardian 1.0 Turbo": { 2024: 130000 },
    },
  },
  Jeep: {
    garantia: 3,
    modelos: {
      "Renegade 1.3 Turbo": { 2024: 140000, 2022: 120000, 2020: 100000 },
      "Compass 1.3 Turbo": { 2024: 190000, 2022: 165000, 2020: 135000 },
    },
  },
  Nissan: {
    garantia: 3,
    modelos: {
      "Kicks 1.6": { 2024: 130000, 2022: 112000, 2020: 95000 },
      "Versa 1.6": { 2024: 115000, 2022: 98000, 2020: 80000 },
      "Frontier 2.3 Diesel": { 2024: 290000, 2022: 240000 },
    },
  },
};

// ----------------------- CRONOGRAMA DE MANUTENÇÃO -----------------------
interface ManutencaoItem {
  id: string;
  nome: string;
  km: number;
  meses: number;
  cat: string;
  icon: LucideIcon;
}

const MANUTENCAO: ManutencaoItem[] = [
  { id: "oleo", nome: "Troca de óleo e filtro de óleo", km: 10000, meses: 12, cat: "Motor", icon: Droplet },
  { id: "filtroar", nome: "Filtro de ar do motor", km: 20000, meses: 24, cat: "Motor", icon: Wind },
  { id: "filtrocabine", nome: "Filtro do ar-condicionado (cabine)", km: 15000, meses: 12, cat: "Conforto", icon: Wind },
  { id: "filtrocomb", nome: "Filtro de combustível", km: 30000, meses: 24, cat: "Motor", icon: Filter },
  { id: "velas", nome: "Velas de ignição", km: 40000, meses: 48, cat: "Motor", icon: Zap },
  { id: "freiopast", nome: "Pastilhas de freio (inspeção/troca)", km: 30000, meses: 24, cat: "Freios", icon: Disc },
  { id: "freiofluido", nome: "Fluido de freio", km: 40000, meses: 24, cat: "Freios", icon: Droplet },
  { id: "correia", nome: "Correia dentada / acessórios", km: 50000, meses: 60, cat: "Motor", icon: Settings },
  { id: "arrefecimento", nome: "Fluido de arrefecimento (radiador)", km: 100000, meses: 60, cat: "Motor", icon: ThermometerSun },
  { id: "alinhamento", nome: "Alinhamento e balanceamento", km: 10000, meses: 12, cat: "Suspensão", icon: Gauge },
  { id: "rodizio", nome: "Rodízio de pneus", km: 10000, meses: 12, cat: "Pneus", icon: RotateCw },
  { id: "pneus", nome: "Pneus (verificar desgaste)", km: 40000, meses: 60, cat: "Pneus", icon: Disc },
  { id: "bateria", nome: "Bateria", km: 60000, meses: 36, cat: "Elétrica", icon: Battery },
  { id: "cambio", nome: "Óleo do câmbio automático", km: 60000, meses: 48, cat: "Transmissão", icon: Cog },
  { id: "suspensao", nome: "Amortecedores e suspensão (inspeção)", km: 50000, meses: 48, cat: "Suspensão", icon: Settings },
];

const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const mapsLink = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export default function App() {
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState("");
  const [anoCompra, setAnoCompra] = useState("");
  const [km, setKm] = useState("");
  const [garantiaAnos, setGarantiaAnos] = useState(3);
  const [feitos, setFeitos] = useState<Record<string, boolean>>({});

  const anoAtual = 2026;

  const modelos = marca ? Object.keys(FIPE[marca].modelos) : [];
  const anos =
    marca && modelo
      ? Object.keys(FIPE[marca].modelos[modelo]).sort((a, b) => Number(b) - Number(a))
      : [];
  const preco = marca && modelo && ano ? FIPE[marca].modelos[modelo][Number(ano)] : null;

  function selecionarMarca(m: string) {
    setMarca(m);
    setModelo("");
    setAno("");
    setAnoCompra("");
    setGarantiaAnos(m ? FIPE[m].garantia : 3);
  }
  function selecionarModelo(m: string) {
    setModelo(m);
    setAno("");
    setAnoCompra("");
  }
  function selecionarAno(a: string) {
    setAno(a);
    setAnoCompra(a);
  }
  function reset() {
    setMarca(""); setModelo(""); setAno("");
    setAnoCompra(""); setKm(""); setGarantiaAnos(3); setFeitos({});
  }

  const anosDeUso = anoCompra ? anoAtual - parseInt(anoCompra) : null;
  const naGarantia = anosDeUso !== null ? anosDeUso < garantiaAnos : null;
  const garantiaRestante = naGarantia ? garantiaAnos - (anosDeUso ?? 0) : 0;

  const kmNum = parseInt(km) || 0;
  function statusItem(item: ManutencaoItem) {
    if (!kmNum) return null;
    const proximaKm = Math.ceil(kmNum / item.km) * item.km;
    const faltam = proximaKm - kmNum;
    if (faltam <= 1500) return { tipo: "breve", texto: `Faça em breve (~${faltam.toLocaleString("pt-BR")} km)` };
    return { tipo: "ok", texto: `Próxima em ~${faltam.toLocaleString("pt-BR")} km` };
  }

  const totalFeitos = Object.values(feitos).filter(Boolean).length;
  const progresso = Math.round((totalFeitos / MANUTENCAO.length) * 100);

  const categorias = useMemo(
    () => [...new Set(MANUTENCAO.map((m) => m.cat))],
    []
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 pb-12">
      {/* HEADER */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white px-5 pt-8 pb-10 shadow-lg">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur">
              <Car size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold leading-tight">Meu Carro</h1>
              <p className="text-blue-100 text-sm">Manutenção Inteligente</p>
            </div>
            {marca && (
              <button
                onClick={reset}
                className="ml-auto flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 transition px-3 py-1.5 rounded-lg"
              >
                <RefreshCw size={15} /> Recomeçar
              </button>
            )}
          </div>
          <p className="text-blue-100 text-sm mt-3">
            Selecione seu veículo para ver o valor de referência, o status da
            garantia, o plano de manutenção e onde fazer os serviços.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 -mt-5 space-y-4">
        {/* CARD 1 — SELEÇÃO DO VEÍCULO */}
        <Card>
          <SectionTitle icon={Search} num="1" title="Selecione seu veículo" />
          <div className="grid sm:grid-cols-3 gap-3 mt-4">
            <Select
              label="Marca"
              value={marca}
              onChange={(e) => selecionarMarca(e.target.value)}
              options={Object.keys(FIPE)}
            />
            <Select
              label="Modelo"
              value={modelo}
              onChange={(e) => selecionarModelo(e.target.value)}
              options={modelos}
              disabled={!marca}
            />
            <Select
              label="Ano"
              value={ano}
              onChange={(e) => selecionarAno(e.target.value)}
              options={anos}
              disabled={!modelo}
            />
          </div>

          {preco && (
            <div className="mt-4 flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <div className="bg-emerald-500 text-white p-2 rounded-lg">
                <CircleDollarSign size={22} />
              </div>
              <div>
                <p className="text-xs text-emerald-700 font-medium uppercase tracking-wide">
                  Valor de referência (FIPE)
                </p>
                <p className="text-2xl font-bold text-emerald-800">{brl(preco)}</p>
                <p className="text-xs text-emerald-600">
                  {marca} {modelo} · {ano}
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* CARD 2 — GARANTIA */}
        {preco && (
          <Card>
            <SectionTitle icon={Shield} num="2" title="Status da garantia" />
            <div className="grid sm:grid-cols-2 gap-3 mt-4">
              <div>
                <label className="text-xs font-medium text-slate-500">
                  Ano de compra
                </label>
                <input
                  type="number"
                  value={anoCompra}
                  min="2000"
                  max={anoAtual}
                  onChange={(e) => setAnoCompra(e.target.value)}
                  className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500">
                  Garantia da montadora
                </label>
                <div className="flex gap-2 mt-1">
                  {[3, 5].map((a) => (
                    <button
                      key={a}
                      onClick={() => setGarantiaAnos(a)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
                        garantiaAnos === a
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-600 border-slate-300 hover:border-blue-400"
                      }`}
                    >
                      {a} anos
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {naGarantia !== null && (
              <div
                className={`mt-4 flex items-start gap-3 rounded-xl p-4 border ${
                  naGarantia
                    ? "bg-emerald-50 border-emerald-200"
                    : "bg-amber-50 border-amber-200"
                }`}
              >
                <div
                  className={`p-2 rounded-lg text-white ${
                    naGarantia ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                >
                  {naGarantia ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                </div>
                <div>
                  {naGarantia ? (
                    <>
                      <p className="font-semibold text-emerald-800">
                        Veículo na garantia
                      </p>
                      <p className="text-sm text-emerald-700">
                        Restam aproximadamente{" "}
                        <strong>
                          {garantiaRestante} {garantiaRestante === 1 ? "ano" : "anos"}
                        </strong>{" "}
                        de cobertura. Faça as revisões na concessionária para não
                        perder a garantia.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-amber-800">
                        Fora do período de garantia
                      </p>
                      <p className="text-sm text-amber-700">
                        Você tem liberdade para escolher oficinas especializadas,
                        geralmente com melhor custo-benefício.
                      </p>
                    </>
                  )}
                </div>
              </div>
            )}
          </Card>
        )}

        {/* CARD 3 — MANUTENÇÃO */}
        {preco && (
          <Card>
            <SectionTitle icon={Wrench} num="3" title="Plano de manutenção preventiva" />

            <div className="mt-4">
              <label className="text-xs font-medium text-slate-500">
                Quilometragem atual (opcional) — para destacar o que está próximo
              </label>
              <div className="flex items-center gap-2 mt-1">
                <Gauge size={18} className="text-slate-400" />
                <input
                  type="number"
                  value={km}
                  placeholder="Ex.: 45000"
                  onChange={(e) => setKm(e.target.value)}
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-400">km</span>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Itens concluídos</span>
                <span>{totalFeitos}/{MANUTENCAO.length}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${progresso}%` }}
                />
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {categorias.map((cat) => (
                <div key={cat}>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">
                    {cat}
                  </h4>
                  <div className="space-y-2">
                    {MANUTENCAO.filter((m) => m.cat === cat).map((item) => {
                      const st = statusItem(item);
                      const done = !!feitos[item.id];
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() =>
                            setFeitos((f) => ({ ...f, [item.id]: !f[item.id] }))
                          }
                          className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition ${
                            done
                              ? "bg-slate-50 border-slate-200 opacity-60"
                              : "bg-white border-slate-200 hover:border-blue-300"
                          }`}
                        >
                          <Icon
                            size={20}
                            className={done ? "text-slate-400" : "text-blue-600"}
                          />
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-medium ${
                                done ? "line-through text-slate-400" : "text-slate-700"
                              }`}
                            >
                              {item.nome}
                            </p>
                            <p className="text-xs text-slate-400 flex items-center gap-1">
                              <Calendar size={11} />
                              A cada {item.km.toLocaleString("pt-BR")} km ou {item.meses} meses
                            </p>
                            {st && !done && (
                              <span
                                className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                                  st.tipo === "breve"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {st.texto}
                              </span>
                            )}
                          </div>
                          {done ? (
                            <CheckCircle2 size={20} className="text-emerald-500" />
                          ) : (
                            <Circle size={20} className="text-slate-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-4 leading-relaxed">
              ⚠️ Valores de referência gerais. O manual do proprietário do seu veículo
              é sempre a fonte oficial dos intervalos exatos.
            </p>
          </Card>
        )}

        {/* CARD 4 — ONDE FAZER */}
        {preco && naGarantia !== null && (
          <Card>
            <SectionTitle icon={MapPin} num="4" title="Onde fazer a manutenção" />
            {naGarantia ? (
              <div className="mt-4">
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                  <Building2 size={18} className="text-blue-600" />
                  Como está <strong>na garantia</strong>, use uma concessionária
                  autorizada {marca}:
                </div>
                <a
                  href={mapsLink(`concessionária autorizada ${marca} perto de mim`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl transition"
                >
                  <MapPin size={22} />
                  <div className="flex-1">
                    <p className="font-semibold">Concessionárias {marca} próximas</p>
                    <p className="text-xs text-blue-100">Abrir busca no Google Maps</p>
                  </div>
                  <ChevronRight size={20} />
                </a>
                <a
                  href={mapsLink(`assistência técnica ${marca} ${modelo}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 mt-2 bg-white border border-slate-200 hover:border-blue-300 p-4 rounded-xl transition"
                >
                  <Wrench size={20} className="text-blue-600" />
                  <div className="flex-1">
                    <p className="font-semibold text-slate-700 text-sm">
                      Assistência técnica oficial
                    </p>
                    <p className="text-xs text-slate-400">Buscar no mapa</p>
                  </div>
                  <ChevronRight size={18} className="text-slate-400" />
                </a>
              </div>
            ) : (
              <div className="mt-4">
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                  <Wrench size={18} className="text-amber-600" />
                  Fora da garantia — busque uma{" "}
                  <strong>oficina especializada em {marca}</strong>:
                </div>
                <a
                  href={mapsLink(`mecânica especializada ${marca} ${modelo} perto de mim`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-amber-500 hover:bg-amber-600 text-white p-4 rounded-xl transition"
                >
                  <MapPin size={22} />
                  <div className="flex-1">
                    <p className="font-semibold">Especialistas em {marca} próximos</p>
                    <p className="text-xs text-amber-50">Abrir busca no Google Maps</p>
                  </div>
                  <ChevronRight size={20} />
                </a>
                <a
                  href={mapsLink(`oficina mecânica de confiança perto de mim`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 mt-2 bg-white border border-slate-200 hover:border-amber-300 p-4 rounded-xl transition"
                >
                  <Wrench size={20} className="text-amber-600" />
                  <div className="flex-1">
                    <p className="font-semibold text-slate-700 text-sm">
                      Oficinas multimarcas próximas
                    </p>
                    <p className="text-xs text-slate-400">Buscar no mapa</p>
                  </div>
                  <ChevronRight size={18} className="text-slate-400" />
                </a>
              </div>
            )}
          </Card>
        )}

        {!preco && (
          <p className="text-center text-sm text-slate-400 py-6">
            👆 Comece selecionando a marca do seu carro acima.
          </p>
        )}
      </div>
    </div>
  );
}

// ----------------------- COMPONENTES AUXILIARES -----------------------
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, num, title }: { icon: LucideIcon; num: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="bg-blue-100 text-blue-700 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm">
        {num}
      </div>
      <h2 className="font-bold text-slate-800 flex items-center gap-2">
        <Icon size={18} className="text-blue-600" />
        {title}
      </h2>
    </div>
  );
}

function Select({
  label, value, onChange, options, disabled,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-slate-500">{label}</label>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full mt-1 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:text-slate-400"
      >
        <option value="">Selecione...</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
