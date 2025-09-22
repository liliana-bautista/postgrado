import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Settings, User } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { AcademicPeriod } from "@/types/academic";

interface HeaderProps {
  activeModule: string;
}

const moduleNames: Record<string, string> = {
  dashboard: 'Dashboard',
  students: 'Gestión de Estudiantes',
  teachers: 'Gestión de Docentes', 
  subjects: 'Gestión de Materias',
  periods: 'Períodos Académicos',
  grades: 'Registro de Notas',
  reports: 'Reportes y Estadísticas'
};

export function Header({ activeModule }: HeaderProps) {
  const [periods] = useLocalStorage<AcademicPeriod[]>('periods', []);
  const [activePeriod] = useLocalStorage<string>('activePeriod', '');
  
  const getCurrentPeriodName = () => {
    if (!activePeriod) return 'Sin período activo';
    const period = periods.find(p => p.id === activePeriod);
    return period ? period.name : 'Período no encontrado';
  };
  return (
    <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {moduleNames[activeModule] || 'Sistema Académico'}
        </h1>
        <p className="text-sm text-muted-foreground">
          Gestión integral para postgrado
        </p>
      </div>
      
      <div className="flex items-center space-x-4">
        <Badge variant="secondary" className="hidden md:block">
          Período Activo: {getCurrentPeriodName()}
        </Badge>
        
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs">
            3
          </Badge>
        </Button>
        
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
        </Button>
        
        <Button variant="ghost" size="icon">
          <User className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}