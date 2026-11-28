import { useParams } from 'react-router-dom';

export function ToolPage() {
  const { toolId } = useParams();

  return (
    <div className="tool-page">
      <header className="tool-page__header">
        <h1 className="tool-page__title">Tool: {toolId}</h1>
        <p className="tool-page__description">Tool workspace coming in Phase 3.</p>
      </header>
      <div className="tool-page__workspace">
        <p>Tool processing engine will be implemented here.</p>
      </div>
    </div>
  );
}