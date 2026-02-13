import { FC } from 'react';
import { FileText } from 'lucide-react';
import type { Source } from '../../types';

interface SourceCitationProps {
  sources: Source[];
}

export const SourceCitation: FC<SourceCitationProps> = ({ sources }) => {
  return (
    <div className="mt-3 pt-3 border-t border-border">
      <div className="text-xs font-medium text-muted-foreground mb-2">
        Источники:
      </div>
      <div className="space-y-2">
        {sources.map((source, index) => (
          <div
            key={source.id}
            className="text-xs p-2 bg-muted rounded-md"
          >
            <div className="flex items-start gap-2">
              <FileText className="h-3 w-3 mt-0.5 flex-shrink-0 text-muted-foreground" />
              <div className="flex-1">
                <div className="font-medium">
                  [{index + 1}] {source.documentName}
                  {source.page && <span>, стр. {source.page}</span>}
                  {source.section && <span> — {source.section}</span>}
                </div>
                <div className="text-muted-foreground mt-1">
                  {source.content}
                </div>
                <div className="text-muted-foreground mt-1">
                  Релевантность: {(source.relevanceScore * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
