import { BaseEdge, EdgeLabelRenderer, EdgeProps, useReactFlow, getSmoothStepPath } from "@xyflow/react";

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
}: EdgeProps) {
  const { setEdges } = useReactFlow();

  // Determine the appropriate path based on source and target positions
  let path = "";
  let labelX = 0;
  let labelY = 0;

  // Create a smooth step path for better visual appearance
  const [smoothPath, smoothLabelX, smoothLabelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16, // Adds a nice curve radius
  });

  path = smoothPath;
  labelX = smoothLabelX;
  labelY = smoothLabelY;

  const handleEdgeDelete = () => {
    // Using React Flow's setEdges to directly modify edges state
    setEdges((edges) => {
      // console.log(`Deleting edge ${id} via edge control`);
      return edges.filter((edge) => edge.id !== id);
    });
  };

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        style={{
          ...style,
          strokeWidth: 1.5,
          stroke: "var(--colors-border, #ddd)",
        }}
      />

      {/* Add a visually hidden but clickable button to delete the edge */}
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            width: "24px",
            height: "16px",
            borderRadius: "3px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "all",
            opacity: 0, // Hidden by default
            transition: "opacity 0.2s",
            backgroundColor: "rgba(255, 0, 0, 0.5)",
            fontSize: "10px",
            fontWeight: "bold",
            color: "white",
            cursor: "pointer",
          }}
          className="nodrag nopan"
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "1";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "0";
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleEdgeDelete();
          }}>
          ✕
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
