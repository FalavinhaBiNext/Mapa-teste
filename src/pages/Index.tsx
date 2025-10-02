import { useState } from "react";
import { MapView } from "@/components/MapView";
import { CompanyModal } from "@/components/CompanyModal";
import { empresasIniciais } from "@/data/empresas";
import { Empresa } from "@/types/empresa";
import { Button } from "@/components/ui/button";
import { MapPin, Route, X, MousePointer2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const Index = () => {
  const [empresas, setEmpresas] = useState<Empresa[]>(empresasIniciais);
  const [empresaSelecionada, setEmpresaSelecionada] = useState<Empresa | null>(null);
  const [rota, setRota] = useState<[number, number][]>([]);
  const [manualPoints, setManualPoints] = useState<[number, number][]>([]);
  const [manualClickMode, setManualClickMode] = useState(false);

  const handleSaveEmpresa = (empresaEditada: Empresa) => {
    setEmpresas((prev) =>
      prev.map((e) => (e.id === empresaEditada.id ? empresaEditada : e))
    );
    setEmpresaSelecionada(empresaEditada);
    toast.success("Empresa atualizada com sucesso!");
  };

  const distancia = (a: Empresa, b: Empresa) =>
    Math.sqrt(Math.pow(a.lat - b.lat, 2) + Math.pow(a.lng - b.lng, 2));

  const otimizarRota = (empresasSelecionadas: Empresa[]) => {
    if (empresasSelecionadas.length <= 2) return empresasSelecionadas;
    let naoVisitados = empresasSelecionadas.slice(1);
    let rotaOtimizada = [empresasSelecionadas[0]];
    while (naoVisitados.length > 0) {
      const ultimo = rotaOtimizada[rotaOtimizada.length - 1];
      naoVisitados.sort((a, b) => distancia(ultimo, a) - distancia(ultimo, b));
      rotaOtimizada.push(naoVisitados.shift()!);
    }
    return rotaOtimizada;
  };

  const handleGenerateRoute = async (
    empresaIds: string[],
    voltarOrigem: boolean,
    otimizar: boolean
  ) => {
    try {
      const lista = empresas.filter((e) => empresaIds.includes(e.id));
      if (empresaSelecionada) lista.unshift(empresaSelecionada);

      if (lista.length < 2) {
        toast.error("Selecione pelo menos duas empresas para criar uma rota!");
        return;
      }

      let ordem = otimizar ? otimizarRota(lista) : lista;
      if (voltarOrigem) ordem.push(ordem[0]);

      const coordsString = ordem.map((e) => `${e.lng},${e.lat}`).join(";");
      const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;
      
      const res = await axios.get(url);
      const coords = res.data.routes[0].geometry.coordinates.map(
        (c: [number, number]) => [c[1], c[0]] as [number, number]
      );
      
      setRota(coords);
      setEmpresaSelecionada(null);
      toast.success("Rota gerada com sucesso!");
    } catch (err) {
      console.error("Erro ao gerar rota:", err);
      toast.error("Erro ao gerar rota. Tente novamente.");
    }
  };

  const handleClearRoute = () => {
    setRota([]);
    setManualPoints([]);
    toast.info("Rota limpa");
  };

  const handleMapClick = async (lat: number, lng: number) => {
    const newPoint: [number, number] = [lat, lng];
    
    if (manualPoints.length === 0) {
      setManualPoints([newPoint]);
      toast.info("Ponto de origem marcado. Clique no destino.");
    } else if (manualPoints.length === 1) {
      // Generate route between the two points
      try {
        const origem = { lat: manualPoints[0][0], lng: manualPoints[0][1] };
        const destino = { lat: newPoint[0], lng: newPoint[1] };
        
        const coordsString = `${origem.lng},${origem.lat};${destino.lng},${destino.lat}`;
        const url = `https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`;
        
        const res = await axios.get(url);
        const coords = res.data.routes[0].geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]] as [number, number]
        );
        
        setRota(coords);
        setManualPoints([...manualPoints, newPoint]);
        setManualClickMode(false);
        toast.success("Rota manual gerada com sucesso!");
      } catch (err) {
        console.error("Erro ao gerar rota manual:", err);
        toast.error("Erro ao gerar rota manual. Tente novamente.");
        setManualPoints([]);
      }
    } else {
      // Reset if already has 2 points
      setManualPoints([newPoint]);
      setRota([]);
      toast.info("Pontos resetados. Clique no destino.");
    }
  };

  const toggleManualMode = () => {
    const newMode = !manualClickMode;
    setManualClickMode(newMode);
    
    if (newMode) {
      setManualPoints([]);
      setRota([]);
      toast.info("Modo manual ativado. Clique em 2 pontos no mapa.");
    } else {
      setManualPoints([]);
      toast.info("Modo manual desativado.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                  Mapa de Empresas
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Curitiba e Região Metropolitana
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={toggleManualMode}
                variant={manualClickMode ? "default" : "outline"}
                size="sm"
                className="gap-2"
              >
                <MousePointer2 className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {manualClickMode ? "Modo Manual ON" : "Rota Manual"}
                </span>
              </Button>
              
              {rota.length > 0 && (
                <Button
                  onClick={handleClearRoute}
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  <span className="hidden sm:inline">Limpar Rota</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <MapView
          empresas={empresas}
          rota={rota}
          manualPoints={manualPoints}
          manualClickMode={manualClickMode}
          onEmpresaClick={setEmpresaSelecionada}
          onMapClick={handleMapClick}
        />

        {/* Info Card */}
        <div className="mt-6 bg-card border border-border rounded-xl p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary p-2 rounded-lg">
              <Route className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">
                Como usar
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Clique em um marcador para ver detalhes e criar rotas entre empresas</li>
                <li>• Use <strong>Rota Manual</strong> para traçar rotas entre 2 pontos quaisquer no mapa</li>
                <li>• Limpe a rota para começar um novo planejamento</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Modal */}
      {empresaSelecionada && (
        <CompanyModal
          empresa={empresaSelecionada}
          empresas={empresas}
          onClose={() => setEmpresaSelecionada(null)}
          onSave={handleSaveEmpresa}
          onGenerateRoute={handleGenerateRoute}
        />
      )}
    </div>
  );
};

export default Index;
