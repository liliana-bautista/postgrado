import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, BookOpen, Calendar, TrendingUp, Award } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Student, Teacher, Subject, AcademicPeriod, Grade } from "@/types/academic";

export function Dashboard() {
  const [students] = useLocalStorage<Student[]>('students', []);
  const [teachers] = useLocalStorage<Teacher[]>('teachers', []);
  const [subjects] = useLocalStorage<Subject[]>('subjects', []);
  const [periods] = useLocalStorage<AcademicPeriod[]>('periods', []);
  const [grades] = useLocalStorage<Grade[]>('grades', []);

  const stats = [
    {
      title: "Estudiantes Activos",
      value: students.length,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12%"
    },
    {
      title: "Docentes",
      value: teachers.length,
      icon: UserCheck,
      color: "text-green-600", 
      bgColor: "bg-green-50",
      change: "+5%"
    },
    {
      title: "Materias Activas",
      value: subjects.length,
      icon: BookOpen,
      color: "text-purple-600",
      bgColor: "bg-purple-50", 
      change: "+8%"
    },
    {
      title: "Períodos",
      value: periods.length,
      icon: Calendar,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      change: "Actual"
    }
  ];

  const avgGrade = grades.length > 0 
    ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="bg-gradient-primary rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Bienvenido al Sistema Académico
            </h1>
            <p className="text-blue-100">
              Gestión integral para postgrado - Panel de control
            </p>
          </div>
          <Award className="h-16 w-16 text-blue-200" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                    <Badge variant="secondary" className="mt-2">
                      {stat.change}
                    </Badge>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Resumen Académico
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Promedio General</span>
              <Badge variant="default" className="text-lg px-3">
                {avgGrade}/5.0
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Notas Registradas</span>
              <span className="font-semibold">{grades.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Período Activo</span>
              <Badge variant="secondary">
                {periods.length > 0 ? periods[periods.length - 1].name : 'Sin período'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start" variant="outline">
              <Users className="mr-2 h-4 w-4" />
              Registrar Nuevo Estudiante
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <BookOpen className="mr-2 h-4 w-4" />
              Crear Nueva Materia
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Calendar className="mr-2 h-4 w-4" />
              Configurar Período
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}