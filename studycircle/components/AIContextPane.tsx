import React from 'react';
import type { ScreenAnalysis } from '../types';
import { SparklesIcon } from './icons';

interface AIContextPaneProps {
    context: ScreenAnalysis | null;
    isLoading: boolean;
}

const AIContextPane: React.FC<AIContextPaneProps> = ({ context, isLoading }) => {
    return (
        <div>
            <h4 className="font-bold text-lg flex items-center mb-3 text-gray-800 dark:text-white">
                <SparklesIcon className="w-5 h-5 mr-2 text-primary dark:text-mint-green" />
                AI Context Helper
            </h4>
            
            {isLoading && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Analyzing screen...</span>
                    </div>
                </div>
            )}

            {!context && !isLoading && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Contextual insights will appear here automatically while you are sharing your screen.
                </p>
            )}

            {context && (
                <div className="space-y-4">
                    <div>
                        <h5 className="font-semibold text-sm mb-1">Summary</h5>
                        <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/50 p-2 rounded-md">{context.summary}</p>
                    </div>

                    {context.codeSnippets.length > 0 && (
                        <div>
                            <h5 className="font-semibold text-sm mb-1">Code Detected</h5>
                            <pre className="text-xs bg-gray-800 text-white p-2 rounded-md overflow-x-auto">
                                <code>{context.codeSnippets.join('\n\n')}</code>
                            </pre>
                        </div>
                    )}
                    
                    <div>
                        <h5 className="font-semibold text-sm mb-1">Suggested Actions</h5>
                        <ul className="list-disc list-inside space-y-1">
                            {context.suggestedActions.map((action, index) => (
                                <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                                    <button className="text-left hover:text-primary dark:hover:text-mint-green underline decoration-dotted underline-offset-2">
                                        {action}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIContextPane;
