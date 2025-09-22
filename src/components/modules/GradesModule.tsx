import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit2, Trash2, BookOpen, User, Calendar, GraduationCap } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Grade, Student, Subject, AcademicPeriod, Enrollment } from "@/types/academic";
import { useToast } from "@/hooks/use-toast";

export function GradesModule() {
  const [grades, setGrades] = useLocalStorage<Grade[]>('grades', []);
  const [enrollments, setEnrollments] = useLocalStorage<Enrollment[]>('enrollments', []);
  const [students] = useLocalStorage<Student[]>('students', []);
  const [subjects] = useLocalStorage<Subject[]>('subjects', []);
  const [periods] = useLocalStorage<AcademicPeriod[]>('periods', []);
  const [activePeriod] = useLocalStorage<string>('activePeriod', '');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEnrollDialogOpen, setIsEnrollDialogOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const [gradeFormData, setGradeFormData] = useState({
    studentId: '',
    subjectId: '',
    periodId: activePeriod,
    grade: 0
  });

  const [enrollFormData, setEnrollFormData] = useState({
    studentId: '',
    subjectId: '',
    periodId: activePeriod
  });

  // Get enrolled students for current period
  const currentEnrollments = enrollments.filter(e => e.periodId === activePeriod);
  
  const filteredGrades = grades.filter(grade => {
    const student = students.find(s => s.id === grade.studentId);
    const subject = subjects.find(s => s.id === grade.subjectId);
    const searchLower = searchTerm.toLowerCase();
    
    return (
      grade.periodId === activePeriod &&
      (student?.fullName.toLowerCase().includes(searchLower) ||
       subject?.name.toLowerCase().includes(searchLower) ||
       subject?.code.toLowerCase().includes(searchLower))
    );
  });

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student ? student.fullName : 'Desconocido';
  };

  const getSubjectName = (subjectId: string) => {
    const subject = subjects.find(s => s.id === subjectId);
    return subject ? subject.name : 'Desconocido';
  };

  const getSubjectCode = (subjectId: string) => {
    const subject = subjects.find(s => s.id === subjectId);
    return subject ? subject.code : '';
  };

  const getPeriodName = (periodId: string) => {
    const period = periods.find(p => p.id === periodId);
    return period ? period.name : 'Desconocido';
  };

  const getGradeStatus = (grade: number) => {
    if (grade >= 14) return { status: 'Aprobado', variant: 'default' as const };
    if (grade >= 10) return { status: 'Regular', variant: 'secondary' as const };
    return { status: 'Reprobado', variant: 'destructive' as const };
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if enrollment exists
    const enrollmentExists = enrollments.some(e => 
      e.studentId === gradeFormData.studentId && 
      e.subjectId === gradeFormData.subjectId && 
      e.periodId === gradeFormData.periodId
    );

    if (!enrollmentExists) {
      toast({
        title: "Error de inscripción",
        description: "El estudiante no está inscrito en esta materia para el período seleccionado.",
        variant: "destructive"
      });
      return;
    }
    
    if (editingGrade) {
      setGrades(prev => prev.map(g => 
        g.id === editingGrade.id 
          ? { ...editingGrade, ...gradeFormData }
          : g
      ));
      toast({
        title: "Nota actualizada",
        description: "La nota se ha actualizado correctamente."
      });
    } else {
      // Check if grade already exists
      const existingGrade = grades.find(g => 
        g.studentId === gradeFormData.studentId && 
        g.subjectId === gradeFormData.subjectId && 
        g.periodId === gradeFormData.periodId
      );

      if (existingGrade) {
        toast({
          title: "Nota duplicada",
          description: "Ya existe una nota para este estudiante en esta materia.",
          variant: "destructive"
        });
        return;
      }

      const newGrade: Grade = {
        id: crypto.randomUUID(),
        ...gradeFormData,
        createdAt: new Date().toISOString()
      };
      setGrades(prev => [...prev, newGrade]);
      toast({
        title: "Nota registrada",
        description: "La nota se ha registrado exitosamente."
      });
    }

    setGradeFormData({ studentId: '', subjectId: '', periodId: activePeriod, grade: 0 });
    setEditingGrade(null);
    setIsDialogOpen(false);
  };

  const handleEnrollmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if enrollment already exists
    const existingEnrollment = enrollments.find(e => 
      e.studentId === enrollFormData.studentId && 
      e.subjectId === enrollFormData.subjectId && 
      e.periodId === enrollFormData.periodId
    );

    if (existingEnrollment) {
      toast({
        title: "Inscripción duplicada",
        description: "El estudiante ya está inscrito en esta materia.",
        variant: "destructive"
      });
      return;
    }

    const newEnrollment: Enrollment = {
      id: crypto.randomUUID(),
      ...enrollFormData,
      createdAt: new Date().toISOString()
    };
    setEnrollments(prev => [...prev, newEnrollment]);
    toast({
      title: "Inscripción realizada",
      description: "El estudiante se ha inscrito exitosamente en la materia."
    });

    setEnrollFormData({ studentId: '', subjectId: '', periodId: activePeriod });
    setIsEnrollDialogOpen(false);
  };

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setGradeFormData({
      studentId: grade.studentId,
      subjectId: grade.subjectId,
      periodId: grade.periodId,
      grade: grade.grade
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setGrades(prev => prev.filter(g => g.id !== id));
    toast({
      title: "Nota eliminada",
      description: "La nota ha sido eliminada del sistema.",
      variant: "destructive"
    });
  };

  if (!activePeriod) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold">No hay período activo</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Para registrar notas, primero debe configurar un período académico activo.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Registro de Notas</h2>
          <p className="text-muted-foreground">
            Gestiona las calificaciones del período: {getPeriodName(activePeriod)}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Dialog open={isEnrollDialogOpen} onOpenChange={setIsEnrollDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <User className="mr-2 h-4 w-4" />
                Inscribir Estudiante
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Inscribir Estudiante en Materia</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEnrollmentSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="enrollStudent">Estudiante</Label>
                  <Select value={enrollFormData.studentId} onValueChange={(value) => setEnrollFormData(prev => ({ ...prev, studentId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar estudiante" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(student => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.fullName} - {student.masteryProgram}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="enrollSubject">Materia</Label>
                  <Select value={enrollFormData.subjectId} onValueChange={(value) => setEnrollFormData(prev => ({ ...prev, subjectId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar materia" />
                    </SelectTrigger>
                    <SelectContent>
                      {subjects.map(subject => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.code} - {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  Inscribir Estudiante
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary shadow-primary">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Nota
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingGrade ? 'Editar Nota' : 'Registrar Nueva Nota'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleGradeSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="student">Estudiante</Label>
                  <Select 
                    value={gradeFormData.studentId} 
                    onValueChange={(value) => setGradeFormData(prev => ({ ...prev, studentId: value }))}
                    disabled={!!editingGrade}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar estudiante" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentEnrollments.map(enrollment => {
                        const student = students.find(s => s.id === enrollment.studentId);
                        return (
                          <SelectItem key={enrollment.id} value={enrollment.studentId}>
                            {student?.fullName}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="subject">Materia</Label>
                  <Select 
                    value={gradeFormData.subjectId} 
                    onValueChange={(value) => setGradeFormData(prev => ({ ...prev, subjectId: value }))}
                    disabled={!!editingGrade}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar materia" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentEnrollments
                        .filter(e => !gradeFormData.studentId || e.studentId === gradeFormData.studentId)
                        .map(enrollment => {
                          const subject = subjects.find(s => s.id === enrollment.subjectId);
                          return (
                            <SelectItem key={enrollment.id} value={enrollment.subjectId}>
                              {subject?.code} - {subject?.name}
                            </SelectItem>
                          );
                        })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="grade">Nota (0-20)</Label>
                  <Input
                    id="grade"
                    type="number"
                    min="0"
                    max="20"
                    step="0.1"
                    value={gradeFormData.grade}
                    onChange={(e) => setGradeFormData(prev => ({ ...prev, grade: parseFloat(e.target.value) }))}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-primary">
                  {editingGrade ? 'Actualizar' : 'Registrar'} Nota
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notas Registradas</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredGrades.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estudiantes Inscritos</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentEnrollments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio General</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredGrades.length > 0 
                ? (filteredGrades.reduce((acc, g) => acc + g.grade, 0) / filteredGrades.length).toFixed(1)
                : '0.0'
              }
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Registro de Calificaciones
            <Badge variant="secondary">{filteredGrades.length} notas</Badge>
          </CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar por estudiante o materia..."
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
                <TableHead>Estudiante</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Nota</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGrades.map(grade => {
                const gradeStatus = getGradeStatus(grade.grade);
                return (
                  <TableRow key={grade.id}>
                    <TableCell className="font-medium">
                      {getStudentName(grade.studentId)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{getSubjectName(grade.subjectId)}</span>
                        <span className="text-sm text-muted-foreground">
                          {getSubjectCode(grade.subjectId)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-lg font-bold">{grade.grade.toFixed(1)}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={gradeStatus.variant}>
                        {gradeStatus.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleEdit(grade)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDelete(grade.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredGrades.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    {searchTerm ? 'No se encontraron notas' : 'No hay notas registradas para el período activo'}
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