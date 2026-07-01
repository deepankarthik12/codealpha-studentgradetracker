import React, { useState } from "react";
import { Plus, Edit2, Trash2, Search } from "lucide-react";
import { useAppStore } from "../store";
import { Class } from "../types";

export default function ClassesView() {
  const { classes, addClass, updateClass, deleteClass } = useAppStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    section: ""
  });

  const filtered = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.section.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateClass({ id: editingId, ...formData });
    } else {
      addClass(formData);
    }
    closeModal();
  };

  const openModal = (c?: Class) => {
    if (c) {
      setEditingId(c.id);
      setFormData({ name: c.name, section: c.section });
    } else {
      setEditingId(null);
      setFormData({ name: "", section: "" });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Classes Registry</h1>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm text-sm font-bold uppercase tracking-wide"
        >
          <Plus className="w-4 h-4" />
          Add Class
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-800/50">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input 
              type="text" 
              placeholder="Search by class name or section..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white dark:bg-slate-800 sticky top-0 z-10">
              <tr>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Class ID</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Section</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">No classes found.</td>
                </tr>
              ) : (
                filtered.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-blue-600 dark:text-blue-400 whitespace-nowrap">{c.id.split('-')[0]}</td>
                    <td className="px-5 py-3 font-medium whitespace-nowrap text-slate-900 dark:text-white">{c.name}</td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{c.section}</td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openModal(c)} className="text-blue-600 hover:text-blue-800 dark:hover:text-blue-400 mr-4">
                        <Edit2 className="w-4 h-4 inline" />
                      </button>
                      <button onClick={() => deleteClass(c.id)} className="text-red-600 hover:text-red-800 dark:hover:text-red-400">
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-6 text-lg">
              {editingId ? "Edit Class" : "Add Class"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Class Name</label>
                <input required type="text" placeholder="e.g. Grade 10" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Section</label>
                <input required type="text" placeholder="e.g. A" value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none text-slate-900 dark:text-white" />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-sm font-bold uppercase tracking-wide">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-bold uppercase tracking-wide">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
