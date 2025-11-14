import React from 'react';
import { AGENTS } from '../constants';
import { AgentName, AgentStatus } from '../types';

interface AgentCardProps {
  icon: React.ComponentType<{ className?: string }>;
  name: string;
  role: string;
  goal: string;
  status: AgentStatus;
  output: string;
}

const StatusIndicator: React.FC<{ status: AgentStatus }> = ({ status }) => {
  switch (status) {
    case AgentStatus.Processing:
      return (
        <div className="flex items-center text-amber-600">
          <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          جاري المعالجة...
        </div>
      );
    case AgentStatus.Completed:
      return (
        <div className="flex items-center text-emerald-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          اكتمل
        </div>
      );
    case AgentStatus.Error:
      return (
        <div className="flex items-center text-rose-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          خطأ
        </div>
      );
    default:
      return <div className="text-slate-500">في الانتظار</div>;
  }
};

const parseMarkdown = (markdownText: string) => {
  if (!markdownText) return '';
  const lines = markdownText.split('\n');
  let html = '';
  let inList = false;
  let inTable = false;

  lines.forEach((line, index) => {
    // Headings
    if (line.startsWith('### ')) {
      html += `
        ${inList ? '</ul>' : ''}
        ${inTable ? '</tbody></table></div>' : ''}
        <h4 class="text-lg font-semibold text-indigo-700 mt-4 mb-2">${line.substring(4)}</h4>
      `;
      inList = false;
      inTable = false;
      return;
    }

    // Lists
    if (line.startsWith('- ')) {
      if (!inList) {
        html += '<ul class="list-disc list-inside space-y-1 mb-3 text-slate-600">';
        inList = true;
      }
      html += `<li>${line.substring(2)}</li>`;
      return;
    }
    if (inList) {
      html += '</ul>';
      inList = false;
    }

    // Tables
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const isSeparator = line.includes('---');
      const cells = line.trim().split('|').slice(1, -1).map(c => c.trim());
      
      if (!inTable) {
        inTable = true;
        html += `
          <div class="overflow-x-auto my-4 border border-slate-200 rounded-lg">
            <table class="min-w-full divide-y divide-slate-200">
              <thead class="bg-slate-100">
                <tr>
                  ${cells.map(header => `<th scope="col" class="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">${header}</th>`).join('')}
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-slate-200">
        `;
      } else if (!isSeparator) {
        html += `
          <tr>
            ${cells.map(cell => `<td class="px-4 py-3 whitespace-nowrap text-sm text-slate-600">${cell}</td>`).join('')}
          </tr>
        `;
      }
      return;
    }
    if (inTable) {
      html += '</tbody></table></div>';
      inTable = false;
    }

    // Paragraphs
    if (line.trim()) {
      html += `<p class="text-slate-700 my-2 leading-relaxed">${line}</p>`;
    }
  });

  if (inList) html += '</ul>';
  if (inTable) html += '</tbody></table></div>';

  return html;
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const htmlContent = parseMarkdown(content);
    return (
        <div 
          className="prose prose-sm max-w-none font-sans text-slate-700 leading-relaxed" 
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
    );
};


export const AgentCard: React.FC<AgentCardProps> = ({ icon: Icon, name, role, goal, status, output }) => {
  const isFinalAgent = name === AGENTS[AgentName.ReportGenerator].name;
  const cardBg = isFinalAgent ? "bg-white/90" : "bg-white/80 backdrop-blur-sm";
  const borderColor = isFinalAgent ? "border-indigo-200" : "border-slate-200";

  return (
    <div className={`p-6 rounded-2xl shadow-md border ${borderColor} transition-all duration-500 ${cardBg}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className="bg-indigo-100 p-3 rounded-full mr-4 shrink-0 border border-indigo-200/50 shadow-sm">
            <Icon className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xl font-bold text-slate-900 truncate">{name}</h3>
            <p className="text-sm text-slate-600">{role}</p>
            <p className="text-xs text-indigo-600/80 mt-1 italic">{goal}</p>
          </div>
        </div>
        <div className="text-sm font-medium ml-2 shrink-0">
          <StatusIndicator status={status} />
        </div>
      </div>
      {(status === AgentStatus.Completed || (status === AgentStatus.Error && output)) && (
        <div className="mt-4 pt-4 border-t border-slate-200/80">
           <MarkdownRenderer content={output} />
        </div>
      )}
    </div>
  );
};