import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  GraduationCap, 
  Users, 
  UserCheck, 
  BookOpen, 
  Calendar, 
  FileText, 
  BarChart3,
  Menu,
  X
} from "lucide-react";

interface SidebarProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'students', label: 'Estudiantes', icon: Users },
  { id: 'teachers', label: 'Docentes', icon: UserCheck },
  { id: 'subjects', label: 'Materias', icon: BookOpen },
  { id: 'periods', label: 'Períodos', icon: Calendar },
  { id: 'grades', label: 'Notas', icon: FileText },
  { id: 'reports', label: 'Reportes', icon: BarChart3 },
];

export function Sidebar({ activeModule, onModuleChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={cn(
      "bg-sidebar border-r border-sidebar-border transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-sidebar-primary" />
            <span className="text-lg font-semibold text-sidebar-foreground">
              AcademiPro
            </span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
        </Button>
      </div>
      
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className={cn(
                "w-full justify-start transition-smooth",
                isActive 
                  ? "bg-gradient-primary text-primary-foreground shadow-primary" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent",
                isCollapsed ? "px-2" : "px-3"
              )}
              onClick={() => onModuleChange(item.id)}
            >
              <Icon className={cn("h-5 w-5", isCollapsed ? "mx-auto" : "mr-3")} />
              {!isCollapsed && <span>{item.label}</span>}
            </Button>
          );
        })}
      </nav>
    </div>
  );
}