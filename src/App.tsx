import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Dashboard } from "@/components/modules/Dashboard";
import { StudentsModule } from "@/components/modules/StudentsModule";
import { TeachersModule } from "@/components/modules/TeachersModule";
import { SubjectsModule } from "@/components/modules/SubjectsModule";
import { PeriodsModule } from "@/components/modules/PeriodsModule";
import { GradesModule } from "@/components/modules/GradesModule";
import { ReportsModule } from "@/components/modules/ReportsModule";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [activeModule, setActiveModule] = useState('dashboard');

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <StudentsModule />;
      case 'teachers':
        return <TeachersModule />;
      case 'subjects':
        return <SubjectsModule />;
      case 'periods':
        return <PeriodsModule />;
      case 'grades':
        return <GradesModule />;
      case 'reports':
        return <ReportsModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <div className="flex h-screen bg-background">
                <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />
                <div className="flex-1 flex flex-col overflow-hidden">
                  <Header activeModule={activeModule} />
                  <main className="flex-1 overflow-auto">
                    {renderModule()}
                  </main>
                </div>
              </div>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
