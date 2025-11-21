import React, { useState, useEffect, useRef } from 'react';
import { ExperimentDesign, ExperimentData, Language } from '../types';
import { useTranslation } from '../constants/i18n';
import { Plus, Trash2, AlertTriangle, Upload, FileSpreadsheet, X, Download } from 'lucide-react';
// @ts-ignore
import { read, utils, writeFile } from 'xlsx';

interface DataInputStageProps {
    design: ExperimentDesign;
    data: ExperimentData;
    setData: (data: ExperimentData) => void;
    onComplete: () => void;
    lang: Language;
}

export const DataInputStage: React.FC<DataInputStageProps> = ({ design, data, setData, onComplete, lang }) => {
    const t = useTranslation(lang);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initialize data structure if empty
    useEffect(() => {
        const newData = { ...data };
        let changed = false;
        design.groups.forEach(g => {
            if (!newData[g.id]) {
                newData[g.id] = [];
                changed = true;
            }
        });
        if (changed) setData(newData);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [design]);

    const [inputs, setInputs] = useState<{ [groupId: string]: string }>({});

    const handleAddValue = (groupId: string) => {
        const valStr = inputs[groupId];
        if (!valStr) return;

        const num = parseFloat(valStr);
        if (!isNaN(num)) {
            setData({
                ...data,
                [groupId]: [...(data[groupId] || []), num]
            });
            setInputs({ ...inputs, [groupId]: '' });
        }
    };

    const handleDeleteValue = (groupId: string, index: number) => {
        const newGroupData = [...(data[groupId] || [])];
        newGroupData.splice(index, 1);
        setData({
            ...data,
            [groupId]: newGroupData
        });
    };

    const handleClearGroup = (groupId: string) => {
        if(confirm(t.deleteConfirm || "Clear data?")) {
            setData({
                ...data,
                [groupId]: []
            });
        }
    };

    // Handle paste event for multi-line data
    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, groupId: string) => {
        e.preventDefault();
        const clipboardData = e.clipboardData.getData('text');
        if (!clipboardData) return;

        // Split by newlines, commas, tabs, or spaces
        const rawValues = clipboardData.split(/[\n\r\t, ]+/);
        const newValues: number[] = [];

        rawValues.forEach(val => {
            const trimmed = val.trim();
            if (trimmed) {
                const num = parseFloat(trimmed);
                if (!isNaN(num)) {
                    newValues.push(num);
                }
            }
        });

        if (newValues.length > 0) {
            setData({
                ...data,
                [groupId]: [...(data[groupId] || []), ...newValues]
            });
        }
    };

    // Handle Template Download
    const handleDownloadTemplate = () => {
        try {
            // Create headers from group names
            const headers = design.groups.map(g => g.name);
            
            // Create a worksheet
            const ws = utils.aoa_to_sheet([headers]);
            
            // Create a workbook
            const wb = utils.book_new();
            utils.book_append_sheet(wb, ws, "Data Template");
            
            // Generate file name based on design objective
            const safeName = (design.objective || "experiment").slice(0, 20).replace(/[^a-z0-9]/gi, '_');
            writeFile(wb, `${safeName}_template.xlsx`);
        } catch (e) {
            console.error("Failed to generate template", e);
            alert(t.error);
        }
    };

    // Handle File Upload (Excel/CSV)
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const buffer = await file.arrayBuffer();
            const workbook = read(buffer);
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

            if (!jsonData || jsonData.length < 2) {
                alert(t.importError);
                return;
            }

            // Normalize headers to lowercase for fuzzy matching
            const headers = jsonData[0].map((h: any) => String(h).trim().toLowerCase());
            
            const newData = { ...data };
            let importedGroupsCount = 0;

            design.groups.forEach(group => {
                // Try to find a matching column
                const groupNameLower = group.name.toLowerCase();
                const colIndex = headers.findIndex(h => h === groupNameLower);

                if (colIndex !== -1) {
                    const groupValues: number[] = [];
                    // Iterate rows (skipping header)
                    for (let i = 1; i < jsonData.length; i++) {
                        const row = jsonData[i];
                        if (row[colIndex] !== undefined) {
                            const val = parseFloat(row[colIndex]);
                            if (!isNaN(val)) {
                                groupValues.push(val);
                            }
                        }
                    }
                    
                    if (groupValues.length > 0) {
                        // Append to existing data or replace? Append for safety.
                        newData[group.id] = [...(newData[group.id] || []), ...groupValues];
                        importedGroupsCount++;
                    }
                }
            });

            if (importedGroupsCount > 0) {
                setData(newData);
                alert(t.importSuccess.replace('{n}', importedGroupsCount.toString()));
            } else {
                alert(t.noMatchingHeaders);
            }

        } catch (err) {
            console.error("Import error", err);
            alert(t.importError);
        } finally {
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const isDataSufficient = design.groups.every(g => (data[g.id]?.length || 0) >= 2);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                 <div>
                    <h2 className="text-xl font-semibold text-slate-800">{t.dataEntry}</h2>
                    <p className="text-slate-500 text-sm mt-1">{t.dataEntryDesc}</p>
                 </div>
                 <div className="flex flex-col items-end gap-2">
                     <div className="flex gap-2">
                         <button 
                            onClick={handleDownloadTemplate}
                            className="flex items-center text-sm bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-3 py-2 rounded-lg shadow-sm transition-colors"
                            title={t.downloadTemplateDesc}
                         >
                             <Download className="w-4 h-4 mr-2 text-indigo-600" />
                             {t.downloadTemplate}
                         </button>
                         <input 
                            type="file" 
                            ref={fileInputRef}
                            accept=".xlsx,.xls,.csv"
                            className="hidden"
                            onChange={handleFileUpload}
                         />
                         <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="flex items-center text-sm bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-3 py-2 rounded-lg shadow-sm transition-colors"
                         >
                             <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-600" />
                             {t.importData}
                         </button>
                     </div>
                     {!isDataSufficient && (
                        <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded-md text-sm">
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            {t.minRequired}
                        </div>
                    )}
                 </div>
             </div>
             
             <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-sm text-blue-800 flex items-start">
                <Upload className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <div>
                    <p className="font-medium">{t.importData}: <span className="font-normal">{t.importDesc}</span></p>
                    <p className="mt-1 opacity-90">{t.pasteTip}</p>
                </div>
             </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {design.groups.map(group => (
                    <div key={group.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                        <div className="p-4 bg-slate-50 border-b border-slate-100">
                            <div className="flex justify-between items-baseline">
                                <h3 className="font-medium text-slate-800 truncate max-w-[150px]" title={group.name}>{group.name}</h3>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-slate-500">
                                        {t.targetN}={group.recommendedN}
                                    </span>
                                    {((data[group.id] || []).length > 0) && (
                                        <button 
                                            onClick={() => handleClearGroup(group.id)}
                                            className="text-xs text-red-500 hover:text-red-700 hover:underline"
                                        >
                                            {t.clearGroup}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-4 flex-1 bg-white min-h-[200px]">
                            <div className="flex gap-2 mb-4">
                                <input
                                    type="text"
                                    value={inputs[group.id] || ''}
                                    onChange={(e) => setInputs({ ...inputs, [group.id]: e.target.value })}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddValue(group.id)}
                                    onPaste={(e) => handlePaste(e, group.id)}
                                    placeholder={t.value}
                                    className="flex-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
                                />
                                <button
                                    onClick={() => handleAddValue(group.id)}
                                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                                {(data[group.id] || []).length === 0 ? (
                                    <p className="text-center text-slate-400 text-sm py-8 italic">{t.noData}</p>
                                ) : (
                                    (data[group.id] || []).map((val, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded group hover:bg-slate-100 transition-colors">
                                            <span className="font-mono text-slate-700">{val}</span>
                                            <button
                                                onClick={() => handleDeleteValue(group.id, idx)}
                                                className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                        <div className="p-2 bg-slate-50 border-t border-slate-100 text-center">
                             <span className={`text-xs font-mono font-medium ${ (data[group.id] || []).length >= 2 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                 {t.currentN} = {(data[group.id] || []).length}
                             </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end">
                <button
                    onClick={onComplete}
                    disabled={!isDataSufficient}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                    {t.runAnalysis}
                    <svg className="ml-2 -mr-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 00-1-1H3zm6 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        </div>
    );
};