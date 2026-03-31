# Backend Implementation Guide for Kanban Board

This document outlines the backend requirements needed to support the Kanban board functionality. After reviewing the existing Task model, we need to make a small addition to support task ordering within columns.

## Model Changes for Task Ordering

To support task ordering within columns, we need to add a new field to the Task model:

```javascript
// Add to the Task schema
{
  // ... existing fields
  order: {
    type: Number,
    default: 0
  }
}
```

This field will store the position of each task within its status column. The existing Task model already has:

- `status` field with the exact enum values we need: 'pending', 'inProgress', 'onHold', 'completed', 'cancelled'
- `priority` field with 'low', 'medium', 'high' values
- Proper relationships to projects, jobs, team members, and tags
- Timestamps for created/updated tracking
- Appropriate indexes for performance

Additionally, add an index for the new field:

```javascript
taskSchema.index({ project: 1, status: 1, order: 1 });
```

## Required API Endpoints

The frontend implementation relies on the following endpoints:

### 1. Task Retrieval

The frontend uses the `useTasks` hook which expects an endpoint that:

```
GET /api/tasks
```

**Query Parameters:**

- `project`: (string) Project ID to filter tasks by project
- `jobId`: (string, optional) Job ID to filter tasks by job
- `page`: (number) Page number for pagination
- `limit`: (number) Number of tasks per page

**Expected Response:**

```json
{
  "data": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "status": "pending" | "inProgress" | "onHold" | "completed" | "cancelled",
      "priority": "low" | "medium" | "high",
      "startDate": "ISO date string",
      "endDate": "ISO date string",
      "project": {
        "_id": "string",
        "name": "string"
      },
      "job": {
        "id": "string",
        "title": "string"
      },
      "teamMembers": [
        {
          "_id": "string",
          "user": {
            "name": {
              "first": "string",
              "last": "string"
            }
          }
        }
      ],
      "tags": [
        {
          "id": "string",
          "name": "string"
        }
      ],
      "createdAt": "ISO date string",
      "updatedAt": "ISO date string"
    }
  ],
  "pagination": {
    "totalDocs": "number",
    "totalPages": "number",
    "currentPage": "number",
    "hasNextPage": "boolean",
    "hasPrevPage": "boolean"
  }
}
```

### 2. Task Status Update

The frontend uses the `useUpdateTask` hook which expects an endpoint that:

```
PATCH /api/tasks/:id
```

**URL Parameters:**

- `id`: (string) Task ID

**Request Body:**

```json
{
  "status": "pending" | "inProgress" | "onHold" | "completed" | "cancelled"
}
```

**Expected Response:**

```json
{
  "id": "string",
  "title": "string",
  "status": "pending" | "inProgress" | "onHold" | "completed" | "cancelled",
  "updatedAt": "ISO date string"
}
```

### 5. Bulk Task Reordering

To efficiently support task ordering within columns, we need a new endpoint that can update multiple tasks at once:

```
PATCH /api/tasks/reorder-bulk
```

**Request Body:**

```json
{
  "tasks": [
    {
      "id": "string",
      "order": "number"
    },
    {
      "id": "string",
      "order": "number"
    }
  ],
  "status": "pending" | "inProgress" | "onHold" | "completed" | "cancelled",
  "projectId": "string"
}
```

**Expected Response:**

```json
{
  "success": true,
  "message": "Tasks reordered successfully",
  "updatedCount": "number"
}
```

This bulk update approach is much more efficient than updating tasks one by one, especially in a production environment with many concurrent users.

### 3. Project Retrieval

The frontend uses the `useProjects` hook which expects an endpoint that:

```
GET /api/projects
```

**Query Parameters:**

- `page`: (number) Page number for pagination
- `limit`: (number) Number of projects per page
- `q`: (string, optional) Search query
- `sort`: (string, optional) Sort order

### 4. Job Retrieval

The frontend uses the `useJobs` hook which expects an endpoint that:

```
GET /api/jobs
```

**Query Parameters:**

- `page`: (number) Page number for pagination
- `limit`: (number) Number of jobs per page
- `projectId`: (string, optional) Project ID to filter jobs by project

## Implementation Notes

1. **Task Status Updates**:

   - The existing model already handles status updates correctly
   - The `completedAt` field is automatically set when status changes to 'completed'
   - The existing pre-save middleware will handle validation and logging

2. **Data Population**:

   - The existing model already has auto-population middleware that populates related entities
   - This matches what the frontend expects (nested objects rather than just IDs)

3. **Performance Considerations**:

   - The existing model already has appropriate indexes for status, project, and job fields
   - For the Kanban board, consider adding a compound index for `{ project: 1, status: 1 }` to optimize the most common query pattern

4. **Controller Implementation**:
   - Implement a controller method for the task status update endpoint
   - Ensure it properly validates the status value against the enum
   - Use the existing Task model's update methods which will trigger the appropriate middleware

## Example Controller Implementations

### 1. Task Status Update Controller

```javascript
// Task status update controller method
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status is one of the allowed values
    const allowedStatuses = ["pending", "inProgress", "onHold", "completed", "cancelled"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status value. Must be one of: ${allowedStatuses.join(", ")}`,
      });
    }

    // Set updatedBy to current user
    req.body.updatedBy = req.user._id;

    // Update the task
    const task = await Task.findByIdAndUpdate(
      id,
      { status, updatedBy: req.user._id },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Return minimal response for performance
    return res.status(200).json({
      id: task._id,
      title: task.title,
      status: task.status,
      updatedAt: task.updatedAt,
    });
  } catch (error) {
    next(error);
  }
};
```

### 2. Bulk Task Reordering Controller

```javascript
// Bulk task reordering controller method
export const bulkReorderTasks = async (req, res, next) => {
  try {
    const { tasks, status, projectId } = req.body;

    // Validate required fields
    if (!Array.isArray(tasks) || tasks.length === 0 || !status || !projectId) {
      return res.status(400).json({
        message: "Missing required fields: tasks array, status, and projectId are required",
      });
    }

    // Validate task entries
    const isValidTasksArray = tasks.every((task) => task.id && (typeof task.order === "number" || task.order === 0));

    if (!isValidTasksArray) {
      return res.status(400).json({
        message: "Each task must have an id and order property",
      });
    }

    // Start a session for transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Create bulk update operations
      const updateOperations = tasks.map((task) => ({
        updateOne: {
          filter: {
            _id: task.id,
            project: projectId,
            status: status,
          },
          update: {
            order: task.order,
            updatedBy: req.user._id,
          },
        },
      }));

      // Execute bulk update
      const result = await Task.bulkWrite(updateOperations, { session });

      // Commit the transaction
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        success: true,
        message: "Tasks reordered successfully",
        updatedCount: result.modifiedCount,
      });
    } catch (error) {
      // Abort transaction on error
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    next(error);
  }
};
```

This implementation is much more efficient for a million-dollar app because:

1. It uses a single database operation to update multiple tasks
2. It reduces network overhead by sending one request instead of many
3. It uses a database transaction to ensure all updates succeed or fail together
4. It includes proper validation and error handling
5. It's optimized for performance with bulk operations

## Testing

Ensure the following test cases are covered:

1. Retrieving tasks with various filter combinations (project, job, pagination)
2. Updating task status through drag and drop operations
3. Handling edge cases like invalid status values or non-existent tasks
4. Performance testing with a large number of tasks

## Security Considerations

1. Ensure the existing authentication and authorization middleware is applied to these endpoints
2. Verify that users can only update tasks they have permission to modify
3. Consider adding rate limiting for the status update endpoint to prevent abuse
