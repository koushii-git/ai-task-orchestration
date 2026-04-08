/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ActionLog } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, SkipForward, TrendingUp, TrendingDown } from 'lucide-react';

interface ActionHistoryProps {
  history: ActionLog[];
}

export const ActionHistory: React.FC<ActionHistoryProps> = ({ history }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-900">Action History</h3>
        <span className="text-xs font-medium text-gray-500">{history.length} actions</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {history.length === 0 ? (
            <div className="text-center py-8 text-gray-400 italic text-sm">No actions recorded yet.</div>
          ) : (
            [...history].reverse().map((log, index) => (
              <motion.div
                key={`${log.step}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
              >
                <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 font-bold text-xs">
                  {log.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-bold text-gray-900 truncate">
                      {log.action.type === 'execute_task' ? (
                        <span className="flex items-center gap-1">
                          <ArrowRight className="w-3 h-3" /> Execute {log.action.taskId}
                        </span>
                      ) : log.action.type === 'skip' ? (
                        <span className="flex items-center gap-1">
                          <SkipForward className="w-3 h-3" /> Skip Step
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <ArrowRight className="w-3 h-3" /> Reprioritize {log.action.taskId}
                        </span>
                      )}
                    </span>
                    <span className={`text-xs font-bold flex items-center gap-0.5 ${log.reward >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {log.reward >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {log.reward > 0 ? `+${log.reward}` : log.reward}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
