# Procedure Flow System

A modular system for managing procedure flows with visual node-based editing.

## Structure

```
src/
├── types/
│   ├── flow.types.ts      # Flow-related type definitions
│   └── procedure.types.ts  # Procedure-specific type definitions
├── utils/
│   └── flowManager.ts     # Core flow management logic
├── contexts/
│   └── ProcedureContext.tsx # React context for state management
└── components/
    └── flow/
        ├── FlowCanvas.tsx   # Visual flow editor
        └── nodes/
            └── CommandNode.tsx # Node component
```

## Key Components

1. **FlowManager (utils/flowManager.ts)**

   - Handles core flow logic
   - Manages node/edge state
   - Tracks positions and deleted nodes
   - Provides operations for node manipulation

2. **ProcedureContext (contexts/ProcedureContext.tsx)**

   - Provides React context for state
   - Bridges FlowManager with React components
   - Handles UI state
   - Manages action fields

3. **Types (types/procedure.types.ts)**
   - Defines interfaces for actions, nodes, etc.
   - Provides type safety
   - Makes the system extensible

## How to Use

1. **Adding a Node**

```typescript
const { handleCommandSelect } = useProcedure();
handleCommandSelect("commandType");
```

2. **Removing a Node**

```typescript
const { removeAction } = useProcedure();
removeAction(index);
```

3. **Moving Nodes**

```typescript
const { moveAction } = useProcedure();
moveAction(fromIndex, toIndex);
```

4. **Updating Node Position**

```typescript
const { updateNodePosition } = useProcedure();
updateNodePosition(nodeId, { x, y });
```

## How to Modify

1. **Adding New Node Types**

   - Add type to CommandType
   - Add config to COMMAND_CONFIGS
   - Update node validation if needed

2. **Modifying Node Behavior**

   - Update FlowManager methods
   - Node operations are centralized in flowManager.ts

3. **Changing Visual Appearance**

   - Modify CommandNode.tsx
   - Update flow.css for styling

4. **Adding New Features**
   - Add types to procedure.types.ts
   - Implement in FlowManager
   - Expose through ProcedureContext
   - Use in components

## Best Practices

1. **State Management**

   - Use FlowManager for flow logic
   - Use ProcedureContext for React state
   - Keep UI state separate from flow state

2. **Type Safety**

   - Define types in procedure.types.ts
   - Use TypeScript interfaces
   - Maintain type consistency

3. **Component Structure**

   - Keep components focused
   - Use composition
   - Separate logic from presentation

4. **Flow Operations**
   - Use FlowManager methods
   - Don't modify flow state directly
   - Update through context

## Common Tasks

1. **Customizing Node Appearance**

   ```typescript
   // In CommandNode.tsx
   const nodeStyle = {
     ...defaultNodeStyles.base,
     // Add custom styles
   };
   ```

2. **Adding Node Validation**

   ```typescript
   // In flowManager.ts
   validateNode = (node: FlowNode): boolean => {
     // Add validation logic
     return isValid;
   };
   ```

3. **Adding New Operations**

   ```typescript
   // In flowManager.ts
   newOperation = (params: any): void => {
     // Implement operation
     // Update state
   };

   // In ProcedureContext.tsx
   const newOperation = useCallback(
     (params: any) => {
       flowManager.newOperation(params);
       updateFlowState();
     },
     [updateFlowState]
   );
   ```

4. **Extending Node Types**
   ```typescript
   // In procedure.types.ts
   export interface ExtendedNodeData extends NodeMetadata {
     // Add new properties
   }
   ```
