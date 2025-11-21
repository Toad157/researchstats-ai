import React, { useState, useRef, useCallback } from 'react';
import { ExperimentDesign, ExperimentData, Language } from '../types';
import { useTranslation } from '../constants/i18n';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
    ErrorBar, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { Download, Image as ImageIcon } from 'lucide-react';

interface VizStageProps {
    design: ExperimentDesign;
    data: ExperimentData;
    lang: Language;
}

// Helper to calculate mean and standard deviation
const calculateStats = (values: number[]) => {
    if (values.length === 0) return { mean: 0, sd: 0 };
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const sd = Math.sqrt(variance);
    return { mean, sd };
};

export const VizStage: React.FC<VizStageProps> = ({ design, data, lang }) => {
    const t = useTranslation(lang);
    const [chartType, setChartType] = useState<'bar' | 'scatter'>('bar');
    const chartRef = useRef<HTMLDivElement>(null);

    // Prepare data for Recharts
    const chartData = design.groups.map(group => {
        const values = data[group.id] || [];
        const { mean, sd } = calculateStats(values);
        return {
            name: group.name,
            mean: parseFloat(mean.toFixed(2)),
            error: [parseFloat((mean - sd).toFixed(2)), parseFloat((mean + sd).toFixed(2))], // For error bars
            sd: parseFloat(sd.toFixed(2)),
            rawValues: values
        };
    });

    // Prepare scatter data (flattened)
    const scatterData = design.groups.flatMap((group, idx) => {
        return (data[group.id] || []).map(val => ({
            x: group.name,
            y: val,
            groupIndex: idx
        }));
    });

    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    const downloadChart = useCallback(() => {
        // Simple SVG download simulation 
        const svg = chartRef.current?.querySelector('svg');
        if (svg) {
            const svgData = new XMLSerializer().serializeToString(svg);
            const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "experiment_chart.svg";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert("Could not capture chart. Please try again.");
        }
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div>
                    <h2 className="text-xl font-semibold text-slate-800">{t.vizTitle}</h2>
                    <p className="text-slate-500 text-sm">{t.vizDesc}</p>
                </div>
                <div className="flex space-x-2">
                     <button
                        onClick={() => setChartType('bar')}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${chartType === 'bar' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {t.barChart}
                    </button>
                    <button
                        onClick={() => setChartType('scatter')}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${chartType === 'scatter' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                        {t.scatterPlot}
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200" ref={chartRef}>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'bar' ? (
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" stroke="#64748b" />
                                <YAxis stroke="#64748b" />
                                <Tooltip 
                                    cursor={{ fill: '#f1f5f9' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend />
                                <Bar dataKey="mean" fill="#6366f1" name={t.meanValue} radius={[4, 4, 0, 0]}>
                                    <ErrorBar dataKey="sd" width={4} strokeWidth={2} stroke="#312e81" />
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        ) : (
                            <ScatterChart margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis type="category" dataKey="x" name="Group" allowDuplicatedCategory={false} stroke="#64748b" />
                                <YAxis type="number" dataKey="y" name="Value" stroke="#64748b" />
                                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: '8px' }}/>
                                <Legend />
                                <Scatter name="Data Points" data={scatterData} fill="#8884d8">
                                    {scatterData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={colors[entry.groupIndex % colors.length]} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="flex justify-end gap-3">
                 <button
                    onClick={downloadChart}
                    className="inline-flex items-center px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <Download className="h-4 w-4 mr-2" />
                    {t.exportSVG}
                </button>
                 <button
                    onClick={() => alert("PNG export requires html2canvas")}
                    className="inline-flex items-center px-4 py-2 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <ImageIcon className="h-4 w-4 mr-2" />
                    {t.exportPNG}
                </button>
            </div>
        </div>
    );
};