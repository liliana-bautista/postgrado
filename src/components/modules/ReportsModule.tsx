import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Download, TrendingUp, Users, BookOpen, Calendar, GraduationCap, Award, AlertTriangle } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { Grade, Student, Subject, AcademicPeriod, Teacher, Enrollment } from "@/types/academic";
import { useToast } from "@/hooks/use-toast";

export function ReportsModule() {
  const [grades] = useLocalStorage<Grade[]>('grades', []);
  const [students] = useLocalStorage<Student[]>('students', []);
  const [subjects] = useLocalStorage<Subject[]>('subjects', []);
  const [periods] = useLocalStorage<AcademicPeriod[]>('periods', []);
  const [teachers] = useLocalStorage<Teacher[]>('teachers', []);
  const [enrollments] = useLocalStorage<Enrollment[]>('enrollments', []);
  const [activePeriod] = useLocalStorage<string>('activePeriod', '');
  const [selectedPeriod, setSelectedPeriod] = useState(activePeriod);
  const { toast } = useToast();

  // Helper functions
  const getPeriodName = (periodId: string) => {
    const period = periods.find(p => p.id === periodId);
    return period ? period.name : 'Desconocido';
  };

  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student ? student.fullName : 'Desconocido';
  };

  const getSubjectName = (subjectId: string) => {
    const subject = subjects.find(s => s.id === subjectId);
    return subject ? subject.name : 'Desconocido';
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher ? teacher.fullName : 'Sin asignar';
  };

  // Filter data by selected period
  const periodGrades = grades.filter(g => g.periodId === selectedPeriod);
  const periodEnrollments = enrollments.filter(e => e.periodId === selectedPeriod);

  // Statistical calculations
  const totalStudents = students.length;
  const totalSubjects = subjects.length;
  const totalTeachers = teachers.length;
  
  const averageGrade = periodGrades.length > 0 
    ? (periodGrades.reduce((acc, g) => acc + g.grade, 0) / periodGrades.length)
    : 0;

  const passedStudents = periodGrades.filter(g => g.grade >= 14).length;
  const failedStudents = periodGrades.filter(g => g.grade < 10).length;
  const passRate = periodGrades.length > 0 ? (passedStudents / periodGrades.length) * 100 : 0;

  // Subject performance
  const subjectStats = subjects.map(subject => {
    const subjectGrades = periodGrades.filter(g => g.subjectId === subject.id);
    const average = subjectGrades.length > 0 
      ? subjectGrades.reduce((acc, g) => acc + g.grade, 0) / subjectGrades.length
      : 0;
    const enrolled = periodEnrollments.filter(e => e.subjectId === subject.id).length;
    const passed = subjectGrades.filter(g => g.grade >= 14).length;
    
    return {
      ...subject,
      average: average,
      enrolled: enrolled,
      graded: subjectGrades.length,
      passed: passed,
      passRate: subjectGrades.length > 0 ? (passed / subjectGrades.length) * 100 : 0
    };
  });

  // Student performance
  const studentStats = students.map(student => {
    const studentGrades = periodGrades.filter(g => g.studentId === student.id);
    const average = studentGrades.length > 0 
      ? studentGrades.reduce((acc, g) => acc + g.grade, 0) / studentGrades.length
      : 0;
    const enrolled = periodEnrollments.filter(e => e.studentId === student.id).length;
    const passed = studentGrades.filter(g => g.grade >= 14).length;
    
    return {
      ...student,
      average: average,
      enrolled: enrolled,
      graded: studentGrades.length,
      passed: passed
    };
  });

  const handleExportReport = (reportType: string) => {
    toast({
      title: "Exportar reporte",
      description: `Funcionalidad de exportación para ${reportType} será implementada próximamente.`
    });
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 16) return "text-green-600";
    if (grade >= 14) return "text-blue-600";
    if (grade >= 10) return "text-yellow-600";
    return "text-red-600";
  };

  const getPassRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-600";
    if (rate >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Reportes y Estadísticas</h2>
          <p className="text-muted-foreground">Análisis detallado del rendimiento académico</p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Seleccionar período" />
            </SelectTrigger>
            <SelectContent>
              {periods.map(period => (
                <SelectItem key={period.id} value={period.id}>
                  {period.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            onClick={() => handleExportReport('general')}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Statistics Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estudiantes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              Registrados en el sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promedio General</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getGradeColor(averageGrade)}`}>
              {averageGrade.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              Período: {getPeriodName(selectedPeriod)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Aprobación</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPassRateColor(passRate)}`}>
              {passRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {passedStudents} de {periodGrades.length} evaluaciones
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Materias Activas</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSubjects}</div>
            <p className="text-xs text-muted-foreground">
              {totalTeachers} docentes asignados
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Tabs defaultValue="subjects" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="subjects">Rendimiento por Materia</TabsTrigger>
          <TabsTrigger value="students">Rendimiento por Estudiante</TabsTrigger>
          <TabsTrigger value="analysis">Análisis Académico</TabsTrigger>
          <TabsTrigger value="transcripts">Actas de Notas</TabsTrigger>
        </TabsList>

        <TabsContent value="subjects" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Estadísticas por Materia
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('materias')}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Materia</TableHead>
                    <TableHead>Docente</TableHead>
                    <TableHead>Inscritos</TableHead>
                    <TableHead>Evaluados</TableHead>
                    <TableHead>Promedio</TableHead>
                    <TableHead>Aprobados</TableHead>
                    <TableHead>% Aprobación</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subjectStats.map(subject => (
                    <TableRow key={subject.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{subject.name}</span>
                          <span className="text-sm text-muted-foreground">{subject.code}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getTeacherName(subject.teacherId)}</TableCell>
                      <TableCell>{subject.enrolled}</TableCell>
                      <TableCell>{subject.graded}</TableCell>
                      <TableCell>
                        <span className={`font-medium ${getGradeColor(subject.average)}`}>
                          {subject.average > 0 ? subject.average.toFixed(1) : '-'}
                        </span>
                      </TableCell>
                      <TableCell>{subject.passed}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${getPassRateColor(subject.passRate)}`}>
                            {subject.passRate > 0 ? subject.passRate.toFixed(1) : '0.0'}%
                          </span>
                          {subject.passRate < 60 && subject.graded > 0 && (
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {subjectStats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No hay datos disponibles para el período seleccionado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Rendimiento Estudiantil
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('estudiantes')}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Programa</TableHead>
                    <TableHead>Materias Inscritas</TableHead>
                    <TableHead>Materias Evaluadas</TableHead>
                    <TableHead>Promedio</TableHead>
                    <TableHead>Aprobadas</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentStats.map(student => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{student.fullName}</span>
                          <span className="text-sm text-muted-foreground">{student.cedula}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.masteryProgram}</Badge>
                      </TableCell>
                      <TableCell>{student.enrolled}</TableCell>
                      <TableCell>{student.graded}</TableCell>
                      <TableCell>
                        <span className={`font-medium ${getGradeColor(student.average)}`}>
                          {student.average > 0 ? student.average.toFixed(1) : '-'}
                        </span>
                      </TableCell>
                      <TableCell>{student.passed}</TableCell>
                      <TableCell>
                        {student.average >= 14 ? (
                          <Badge variant="default">Excelente</Badge>
                        ) : student.average >= 10 ? (
                          <Badge variant="secondary">Regular</Badge>
                        ) : student.average > 0 ? (
                          <Badge variant="destructive">Necesita Apoyo</Badge>
                        ) : (
                          <Badge variant="outline">Sin Evaluar</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {studentStats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No hay estudiantes registrados
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Distribución de Calificaciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Excelente (16-20)</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">
                      {periodGrades.filter(g => g.grade >= 16).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {periodGrades.length > 0 
                        ? ((periodGrades.filter(g => g.grade >= 16).length / periodGrades.length) * 100).toFixed(1)
                        : '0.0'
                      }%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Bueno (14-15.9)</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {periodGrades.filter(g => g.grade >= 14 && g.grade < 16).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {periodGrades.length > 0 
                        ? ((periodGrades.filter(g => g.grade >= 14 && g.grade < 16).length / periodGrades.length) * 100).toFixed(1)
                        : '0.0'
                      }%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Regular (10-13.9)</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {periodGrades.filter(g => g.grade >= 10 && g.grade < 14).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {periodGrades.length > 0 
                        ? ((periodGrades.filter(g => g.grade >= 10 && g.grade < 14).length / periodGrades.length) * 100).toFixed(1)
                        : '0.0'
                      }%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>Insuficiente (0-9.9)</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">
                      {periodGrades.filter(g => g.grade < 10).length}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {periodGrades.length > 0 
                        ? ((periodGrades.filter(g => g.grade < 10).length / periodGrades.length) * 100).toFixed(1)
                        : '0.0'
                      }%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumen del Período</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Período Actual
                  </span>
                  <Badge variant="outline">{getPeriodName(selectedPeriod)}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Estudiantes Inscritos
                  </span>
                  <span className="font-medium">{periodEnrollments.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Evaluaciones Registradas
                  </span>
                  <span className="font-medium">{periodGrades.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    Estudiantes Aprobados
                  </span>
                  <span className="font-medium text-green-600">{passedStudents}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Estudiantes en Riesgo
                  </span>
                  <span className="font-medium text-red-600">{failedStudents}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="transcripts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Actas de Notas por Programa</CardTitle>
              <p className="text-sm text-muted-foreground">
                Generar actas oficiales de calificaciones organizadas por programa académico
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Group students by mastery program */}
                {Array.from(new Set(students.map(s => s.masteryProgram))).map(program => {
                  const programStudents = students.filter(s => s.masteryProgram === program);
                  const programSubjects = subjects.filter(subject => {
                    // Get students enrolled in this subject for this period
                    const subjectEnrollments = periodEnrollments.filter(e => e.subjectId === subject.id);
                    const enrolledStudentIds = subjectEnrollments.map(e => e.studentId);
                    // Check if any student from this program is enrolled
                    return programStudents.some(student => enrolledStudentIds.includes(student.id));
                  });

                  return programSubjects.map(subject => {
                    const subjectEnrollments = periodEnrollments.filter(e => e.subjectId === subject.id);
                    const enrolledProgramStudents = programStudents.filter(student => 
                      subjectEnrollments.some(e => e.studentId === student.id)
                    );
                    
                    if (enrolledProgramStudents.length === 0) return null;

                    const studentsWithGrades = enrolledProgramStudents.map(student => {
                      const grade = periodGrades.find(g => 
                        g.studentId === student.id && 
                        g.subjectId === subject.id && 
                        g.periodId === selectedPeriod
                      );
                      return {
                        ...student,
                        grade: grade ? grade.grade : null
                      };
                    }).sort((a, b) => a.fullName.localeCompare(b.fullName));

                    return (
                      <div key={`${program}-${subject.id}`} className="border rounded-lg p-6 bg-card">
                        {/* Header Information */}
                        <div className="mb-6 space-y-3">
                          <div className="text-center border-b pb-4">
                            <h3 className="text-xl font-bold text-primary">ACTA DE CALIFICACIONES</h3>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="font-medium">Programa:</span>
                                <span className="text-right">{program}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium">Período Académico:</span>
                                <span className="text-right">{getPeriodName(selectedPeriod)}</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="font-medium">Materia:</span>
                                <span className="text-right">{subject.name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium">Código:</span>
                                <span className="text-right">{subject.code}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="font-medium">Docente:</span>
                                <span className="text-right">{getTeacherName(subject.teacherId)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Students Table */}
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow className="bg-muted/50">
                                <TableHead className="text-center font-bold">N°</TableHead>
                                <TableHead className="font-bold">Cédula de Identidad</TableHead>
                                <TableHead className="font-bold">Apellidos y Nombres</TableHead>
                                <TableHead className="text-center font-bold">Calificación</TableHead>
                                <TableHead className="text-center font-bold">Observaciones</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {studentsWithGrades.map((student, index) => (
                                <TableRow key={student.id} className="border-b">
                                  <TableCell className="text-center font-medium">
                                    {index + 1}
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {student.cedula}
                                  </TableCell>
                                  <TableCell className="font-medium">
                                    {student.fullName}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <span className={`font-bold ${student.grade ? getGradeColor(student.grade) : 'text-muted-foreground'}`}>
                                      {student.grade ? student.grade.toFixed(1) : 'S/N'}
                                    </span>
                                  </TableCell>
                                  <TableCell className="text-center">
                                    {student.grade === null ? (
                                      <Badge variant="outline">Sin Evaluar</Badge>
                                    ) : student.grade >= 14 ? (
                                      <Badge variant="default">Aprobado</Badge>
                                    ) : student.grade >= 10 ? (
                                      <Badge variant="secondary">Aplazado</Badge>
                                    ) : (
                                      <Badge variant="destructive">Reprobado</Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              ))}
                              {studentsWithGrades.length === 0 && (
                                <TableRow>
                                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                    No hay estudiantes inscritos en esta materia
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>

                        {/* Footer with signatures */}
                        <div className="mt-8 pt-6 border-t">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-sm">
                            <div className="space-y-12">
                              <div>
                                <div className="border-t border-foreground/20 mx-4"></div>
                                <p className="mt-2 font-medium">Docente</p>
                                <p className="text-xs text-muted-foreground">{getTeacherName(subject.teacherId)}</p>
                              </div>
                            </div>
                            <div className="space-y-12">
                              <div>
                                <div className="border-t border-foreground/20 mx-4"></div>
                                <p className="mt-2 font-medium">Coordinador Académico</p>
                              </div>
                            </div>
                            <div className="space-y-12">
                              <div>
                                <div className="border-t border-foreground/20 mx-4"></div>
                                <p className="mt-2 font-medium">Director de Programa</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-center mt-6 text-xs text-muted-foreground">
                            Fecha de emisión: {new Date().toLocaleDateString('es-ES')}
                          </div>
                        </div>

                        {/* Print/Export Button */}
                        <div className="flex justify-end mt-4">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleExportReport(`acta-${program}-${subject.code}`)}
                            className="flex items-center gap-2"
                          >
                            <FileText className="h-4 w-4" />
                            Exportar Acta
                          </Button>
                        </div>
                      </div>
                    );
                  }).filter(Boolean);
                })}
                
                {periods.length === 0 || !selectedPeriod && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No hay período seleccionado</h3>
                    <p className="text-muted-foreground">
                      Selecciona un período académico para generar las actas de notas
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}