import { useState, useEffect } from "react";
import { Empresa } from "@/types/empresa";
import { X, MapPin, Phone, Mail, Building2, Save, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

interface CompanyModalProps {
  empresa: Empresa;
  empresas: Empresa[];
  onClose: () => void;
  onSave: (empresa: Empresa) => void;
  onGenerateRoute: (empresaIds: string[], voltarOrigem: boolean, otimizar: boolean) => void;
}

export const CompanyModal = ({
  empresa,
  empresas,
  onClose,
  onSave,
  onGenerateRoute,
}: CompanyModalProps) => {
  const [editedEmpresa, setEditedEmpresa] = useState<Empresa>(empresa);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [voltarOrigem, setVoltarOrigem] = useState(false);
  const [otimizar, setOtimizar] = useState(false);

  useEffect(() => {
    setEditedEmpresa(empresa);
  }, [empresa]);

  const handleSave = () => {
    onSave(editedEmpresa);
  };

  const handleGenerateRoute = () => {
    onGenerateRoute(selectedCompanies, voltarOrigem, otimizar);
  };

  const toggleCompany = (id: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(id) ? prev.filter((cId) => cId !== id) : [...prev, id]
    );
  };

  const otherCompanies = empresas.filter((e) => e.id !== empresa.id);

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl w-full max-w-lg h-auto shadow-xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{empresa.nome}</h2>
            <p className="text-sm opacity-90 flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {empresa.endereco}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <ScrollArea className="max-h-[calc(90vh-200px)]">
          <div className="p-6 space-y-6">
            {/* Company Details */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Nome da Empresa
                </Label>
                <Input
                  id="nome"
                  value={editedEmpresa.nome}
                  onChange={(e) =>
                    setEditedEmpresa({ ...editedEmpresa, nome: e.target.value })
                  }
                  className="border-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endereco" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Endereço
                </Label>
                <Input
                  id="endereco"
                  value={editedEmpresa.endereco}
                  onChange={(e) =>
                    setEditedEmpresa({ ...editedEmpresa, endereco: e.target.value })
                  }
                  className="border-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Telefone
                  </Label>
                  <Input
                    id="telefone"
                    value={editedEmpresa.telefone}
                    onChange={(e) =>
                      setEditedEmpresa({ ...editedEmpresa, telefone: e.target.value })
                    }
                    className="border-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={editedEmpresa.email || ""}
                    onChange={(e) =>
                      setEditedEmpresa({ ...editedEmpresa, email: e.target.value })
                    }
                    className="border-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea
                  id="descricao"
                  value={editedEmpresa.descricao || ""}
                  onChange={(e) =>
                    setEditedEmpresa({ ...editedEmpresa, descricao: e.target.value })
                  }
                  className="border-input min-h-[80px]"
                  placeholder="Adicione uma descrição..."
                />
              </div>
            </div>

            {/* Route Planning */}
            <div className="border-t border-border pt-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="bg-primary/10 text-primary p-2 rounded-lg">
                  <Route className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Planejar Rota</h3>
                  <p className="text-xs text-muted-foreground">
                    Crie rotas otimizadas entre múltiplas empresas
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Selecione os destinos (origem: {empresa.nome}):
                </Label>
                <ScrollArea className="h-40 border border-border rounded-lg p-3 bg-muted/30">
                  <div className="space-y-2">
                    {otherCompanies.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Nenhuma outra empresa disponível
                      </p>
                    ) : (
                      otherCompanies.map((e) => (
                        <div 
                          key={e.id} 
                          className="flex items-center space-x-2 p-2 rounded hover:bg-muted/50 transition-colors"
                        >
                          <Checkbox
                            id={`company-${e.id}`}
                            checked={selectedCompanies.includes(e.id)}
                            onCheckedChange={() => toggleCompany(e.id)}
                          />
                          <label
                            htmlFor={`company-${e.id}`}
                            className="text-sm cursor-pointer flex-1"
                          >
                            {e.nome}
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="voltarOrigem"
                    checked={voltarOrigem}
                    onCheckedChange={(checked) => setVoltarOrigem(checked as boolean)}
                  />
                  <label htmlFor="voltarOrigem" className="text-sm cursor-pointer">
                    Voltar à origem
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="otimizar"
                    checked={otimizar}
                    onCheckedChange={(checked) => setOtimizar(checked as boolean)}
                  />
                  <label htmlFor="otimizar" className="text-sm cursor-pointer">
                    Otimizar rota automaticamente
                  </label>
                </div>
              </div>

              <Button
                onClick={handleGenerateRoute}
                className="w-full gap-2"
                disabled={selectedCompanies.length === 0}
                size="lg"
              >
                <Route className="h-5 w-5" />
                {selectedCompanies.length > 0 
                  ? `Gerar Rota (${selectedCompanies.length + 1} locais)`
                  : "Gerar Rota"
                }
              </Button>
              
              {selectedCompanies.length === 0 && (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Selecione pelo menos uma empresa para criar uma rota
                </p>
              )}
            </div>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-6 border-t border-border flex gap-3">
          <Button onClick={handleSave} className="flex-1">
            <Save className="h-4 w-4 mr-2" />
            Salvar Alterações
          </Button>
          <Button onClick={onClose} variant="outline">
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
};
