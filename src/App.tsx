/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./store";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import StudentsView from "./components/StudentsView";
import ClassesView from "./components/ClassesView";
import SubjectsView from "./components/SubjectsView";
import GradesView from "./components/GradesView";
import ReportsView from "./components/ReportsView";
import AIFeaturesView from "./components/AIFeaturesView";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="flex h-screen bg-[#F8FAFC] dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100 overflow-hidden">
          <Sidebar />
          <main className="flex-1 flex flex-col overflow-hidden relative">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<StudentsView />} />
              <Route path="/classes" element={<ClassesView />} />
              <Route path="/subjects" element={<SubjectsView />} />
              <Route path="/grades" element={<GradesView />} />
              <Route path="/reports" element={<ReportsView />} />
              <Route path="/ai" element={<AIFeaturesView />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
