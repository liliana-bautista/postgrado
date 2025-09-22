import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit2, Trash2, Calendar, CheckCircle2, Clock } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AcademicPeriod } from "@/types/academic";
import { useToast } from "@/hooks/use-toast";

export function PeriodsModule() {
  const [periods, setPeriods] = useLocalStorage<AcademicPeriod[]>('periods', []);
  const [activePeriod, setActivePeriod] = useLocalStorage<string>('activePeriod', '');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<AcademicPeriod | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: ''
  });

  const filteredPeriods = periods.filter(period =>
    period.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingPeriod) {
      setPeriods(prev => prev.map(p => 
        p.id === editingPeriod.id 
          ? { ...editingPeriod, ...formData }
          : p
      ));
      toast({
        title: "Período actualizado",
        description: "Los datos del período se han actualizado correctamente."
      });
    } else {
      const newPeriod: AcademicPeriod = {
        id: crypto.randomUUID(),
        ...formData,
        createdAt: new Date().toISOString()
      };
      setPeriods(prev => [...prev, newPeriod]);
      
      // Set as active period if it's the first one
      if (periods.length === 0) {
        setActivePeriod(newPeriod.id);
      }
      
      toast({
        title: "Período registrado",
        description: "El nuevo período académico se ha registrado exitosamente."
      });
    }

    setFormData({ name: '', startDate: '', endDate: '' });
    setEditingPeriod(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (period: AcademicPeriod) => {
    setEditingPeriod(period);
    setFormData({
      name: period.name,
      startDate: period.startDate,
      endDate: period.endDate
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setPeriods(prev => prev.filter(p => p.id !== id));
    if (activePeriod === id) {
      setActivePeriod('');
    }
    toast({
      title: "Período eliminado",
      description: "El período académico ha sido eliminado del sistema.",
      variant: "destructive"
    });
  };

  const handleSetActive = (periodId: string) => {
    setActivePeriod(periodId);
    const period = periods.find(p => p.id === periodId);
    toast({
      title: "Período activado",
      description: `El período "${period?.name}" ahora está activo.`
    });
  };

  const isActive = (periodId: string) => activePeriod === periodId;
  const isPeriodActive = (period: AcademicPeriod) => {
    const now = new Date();
    const start = new Date(period.startDate);
    const end = new Date(period.endDate);
    return now >= start && now <= end;
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Períodos Académicos</h2>
          <p className="text-muted-foreground">Gestiona los períodos académicos del sistema</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary shadow-primary">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Período
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingPeriod ? 'Editar Período' : 'Registrar Nuevo Período'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nombre del Período</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: 2025-I, 2025-II"
                  required
                />
              </div>
              <div>
                <Label htmlFor="startDate">Fecha de Inicio</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="endDate">Fecha de Fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-primary">
                {editingPeriod ? 'Actualizar' : 'Registrar'} Período
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Lista de Períodos
            <Badge variant="secondary">{periods.length} períodos</Badge>
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar períodos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Período</TableHead>
                <TableHead>Fecha Inicio</TableHead>
                <TableHead>Fecha Fin</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPeriods.map(period => (
                <TableRow key={period.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{period.name}</span>
                      {isActive(period.id) && (
                        <Badge variant="default" className="ml-2">
                          Activo
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{new Date(period.startDate).toLocaleDateString('es-ES')}</TableCell>
                  <TableCell>{new Date(period.endDate).toLocaleDateString('es-ES')}</TableCell>
                  <TableCell>
                    {isPeriodActive(period) ? (
                      <Badge variant="default" className="flex items-center gap-1 w-fit">
                        <CheckCircle2 className="h-3 w-3" />
                        En curso
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        <Clock className="h-3 w-3" />
                        Inactivo
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {!isActive(period.id) && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleSetActive(period.id)}
                        >
                          Activar
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleEdit(period)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDelete(period.id)}
                        disabled={isActive(period.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredPeriods.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {searchTerm ? 'No se encontraron períodos' : 'No hay períodos registrados'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}