import React, { useState } from 'react';
import { Sequence, SequenceStep } from '../../types';
import { X, Plus, Trash2, GripVertical, Settings2, Save, ArrowUp, ArrowDown } from 'lucide-react';

interface Props {
  sequence: Sequence;
  isOpen: boolean;
  onClose: () => void;
  onSave: (seq: Sequence) => void;
  tools: any;
}

export function SequenceEditorModal({ sequence, isOpen, onClose, onSave, tools }: Props) {
  const [editing, setEditing] = useState<Sequence>(JSON.parse(JSON.stringify(sequence)));
  
  if (!isOpen) return null;

  const handleAddStep = () => {
    setEditing(prev => ({
      ...prev,
      steps: [...(prev.steps || []), { delayDays: 1, subject: 'New Email', emailContent: '<p>Hello {{lead_name}},</p>', affiliateProgram: '' }]
    }));
  };

  const handleMoveStepUp = (index: number) => {
    if (index === 0) return;
    setEditing(prev => {
      const newSteps = [...prev.steps];
      const temp = newSteps[index];
      newSteps[index] = newSteps[index - 1];
      newSteps[index - 1] = temp;
      return { ...prev, steps: newSteps };
    });
  };

  const handleMoveStepDown = (index: number) => {
    if (index === editing.steps.length - 1) return;
    setEditing(prev => {
      const newSteps = [...prev.steps];
      const temp = newSteps[index];
      newSteps[index] = newSteps[index + 1];
      newSteps[index + 1] = temp;
      return { ...prev, steps: newSteps };
    });
  };

  const handleRemoveStep = (index: number) => {
    setEditing(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index)
    }));
  };

  const handleChangeStep = (index: number, field: keyof SequenceStep, value: any) => {
    setEditing(prev => {
      const newSteps = [...prev.steps];
      newSteps[index] = { ...newSteps[index], [field]: value };
      return { ...prev, steps: newSteps };
    });
  };

  const handleSave = () => {
    if (!editing.id) {
      editing.id = editing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substr(2, 5);
    }
    onSave(editing);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-800/50">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-400" />
            {sequence.id ? 'Edit Sequence' : 'New Sequence'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Sequence Name</label>
              <input
                type="text"
                value={editing.name}
                onChange={e => setEditing({...editing, name: e.target.value})}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                placeholder="e.g., Welcome Sequence"
              />
            </div>
            <div className="space-y-2 flex items-center pt-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={e => setEditing({...editing, isActive: e.target.checked})}
                  className="w-4 h-4 rounded border-slate-700 text-indigo-500 focus:ring-indigo-500 bg-slate-950"
                />
                <span className="text-sm font-medium text-slate-300">Active Sequence</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Email Steps</h3>
              <button 
                onClick={handleAddStep}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Email
              </button>
            </div>

            <div className="space-y-4">
              {editing.steps.map((step, index) => (
                <div key={index} className="p-4 bg-slate-800/30 border border-slate-700 rounded-xl space-y-4 relative group">
                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <button 
                      onClick={() => handleMoveStepUp(index)}
                      disabled={index === 0}
                      className="p-1.5 bg-slate-700/50 text-slate-300 hover:bg-slate-600 rounded-md disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleMoveStepDown(index)}
                      disabled={index === editing.steps.length - 1}
                      className="p-1.5 bg-slate-700/50 text-slate-300 hover:bg-slate-600 rounded-md disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleRemoveStep(index)}
                      className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1 grid grid-cols-12 gap-4">
                      <div className="col-span-3">
                        <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block mb-1">Delay (Days)</label>
                        <input
                          type="number"
                          value={step.delayDays}
                          onChange={e => handleChangeStep(index, 'delayDays', parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
                        />
                      </div>
                      <div className="col-span-9">
                        <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block mb-1">Subject Line</label>
                        <input
                          type="text"
                          value={step.subject}
                          onChange={e => handleChangeStep(index, 'subject', e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block mb-1">Affiliate Mapping (Optional)</label>
                    <select
                      value={step.affiliateProgram || ''}
                      onChange={e => handleChangeStep(index, 'affiliateProgram', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white"
                    >
                      <option value="">None</option>
                      {Object.values(tools).map((t: any) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1">If set, use `{'{{affiliate_url}}'}` in the content to insert the link.</p>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block mb-1">Email HTML Content</label>
                    <textarea
                      value={step.emailContent}
                      onChange={e => handleChangeStep(index, 'emailContent', e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-white font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">Available variables: `{'{{lead_name}}'}`, `{'{{unsubscribe_url}}'}`</p>
                  </div>
                </div>
              ))}
              
              {editing.steps.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm border-2 border-dashed border-slate-700 rounded-xl">
                  No emails in this sequence yet. Add one to get started.
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-800/50 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-slate-300 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-md"
          >
            <Save className="w-4 h-4" />
            Save Sequence
          </button>
        </div>
      </div>
    </div>
  );
}
