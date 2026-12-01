'use client';

import { useState } from 'react';
import { GripVertical, Plus, Trash2, ClipboardPaste, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils/cn';
import type { WizardState, WizardTopic } from './wizard-types';

export function StepTopics({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  const [bulkOpen, setBulkOpen] = useState(false);

  function updateTopic(tempId: string, patch: Partial<WizardTopic>) {
    onChange({
      topics: state.topics.map(t => (t.tempId === tempId ? { ...t, ...patch } : t)),
    });
  }

  function addTopic() {
    onChange({
      topics: [
        ...state.topics,
        {
          tempId: crypto.randomUUID(),
          name: '',
          priority: 'medium',
          difficulty: 'medium',
          learningMinutes: 60,
          revisionMinutes: 20,
        },
      ],
    });
  }

  function removeTopic(tempId: string) {
    if (state.topics.length === 1) return;
    onChange({ topics: state.topics.filter(t => t.tempId !== tempId) });
  }

  function moveTopic(tempId: string, delta: -1 | 1) {
    const idx = state.topics.findIndex(t => t.tempId === tempId);
    const next = idx + delta;
    if (next < 0 || next >= state.topics.length) return;
    const arr = [...state.topics];
    [arr[idx], arr[next]] = [arr[next], arr[idx]];
    onChange({ topics: arr });
  }

  function handleBulk(lines: string[]) {
    const cleaned = lines.map(s => s.trim()).filter(Boolean);
    if (!cleaned.length) return;
    onChange({
      topics: cleaned.map(name => ({
        tempId: crypto.randomUUID(),
        name,
        priority: 'medium' as const,
        difficulty: 'medium' as const,
        learningMinutes: 60,
        revisionMinutes: 20,
      })),
    });
    setBulkOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Topics</h2>
          <p className="text-sm text-muted-foreground">
            Add everything you want to learn. Reorder by priority — the scheduler processes top to bottom.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setBulkOpen(true)}>
          <ClipboardPaste className="h-4 w-4 mr-1.5" />
          Bulk paste
        </Button>
      </div>

      <div className="space-y-3">
        {state.topics.map((topic, idx) => (
          <div
            key={topic.tempId}
            className="rounded-lg border p-3 space-y-3"
          >
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-xs text-muted-foreground w-6 shrink-0">
                {idx + 1}
              </span>
              <Input
                placeholder="Topic name"
                value={topic.name}
                onChange={e => updateTopic(topic.tempId, { name: e.target.value })}
                maxLength={200}
                className="flex-1"
              />
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => moveTopic(topic.tempId, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => moveTopic(topic.tempId, 1)}
                  disabled={idx === state.topics.length - 1}
                  aria-label="Move down"
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => removeTopic(topic.tempId)}
                  disabled={state.topics.length === 1}
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Priority</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  value={topic.priority}
                  onChange={e =>
                    updateTopic(topic.tempId, { priority: e.target.value as WizardTopic['priority'] })
                  }
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Difficulty</Label>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  value={topic.difficulty}
                  onChange={e =>
                    updateTopic(topic.tempId, { difficulty: e.target.value as WizardTopic['difficulty'] })
                  }
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Learning (min)</Label>
                <Input
                  type="number"
                  min={5}
                  step={5}
                  className="h-9"
                  value={topic.learningMinutes}
                  onChange={e =>
                    updateTopic(topic.tempId, { learningMinutes: Math.max(5, +e.target.value || 5) })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Per revision (min)</Label>
                <Input
                  type="number"
                  min={5}
                  step={5}
                  className="h-9"
                  value={topic.revisionMinutes}
                  onChange={e =>
                    updateTopic(topic.tempId, { revisionMinutes: Math.max(5, +e.target.value || 5) })
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" onClick={addTopic} className="w-full">
        <Plus className="h-4 w-4 mr-1.5" />
        Add topic
      </Button>

      {bulkOpen && (
        <BulkPasteDialog
          onCancel={() => setBulkOpen(false)}
          onConfirm={handleBulk}
        />
      )}
    </div>
  );
}

function BulkPasteDialog({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: (lines: string[]) => void;
}) {
  const [text, setText] = useState('');
  const lines = text.split('\n').map(s => s.trim()).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-background rounded-lg max-w-lg w-full p-5 space-y-4 border">
        <div>
          <h3 className="font-semibold">Bulk paste topics</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Paste one topic per line. Existing topics will be replaced.
          </p>
        </div>
        <textarea
          autoFocus
          rows={10}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder={'Algebra\nGeometry\nTrigonometry\nCalculus'}
          value={text}
          onChange={e => setText(e.target.value)}
        />
        <div className="text-xs text-muted-foreground">
          {lines.length} topic{lines.length === 1 ? '' : 's'} will be imported.
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => onConfirm(lines)} disabled={lines.length === 0}>
            Import {lines.length}
          </Button>
        </div>
      </div>
    </div>
  );
}